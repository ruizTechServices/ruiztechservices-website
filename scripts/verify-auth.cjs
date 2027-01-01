const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const { NextRequest } = require("next/server");

// Execute real middleware and Next response handling; only Supabase is stubbed.
function middleware({ admin = false, missingClaims = false } = {}) {
  const source = ts.transpileModule(
    fs.readFileSync("lib/supabase/middleware.ts", "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  ).outputText;
  let calls = 0;
  const stubs = {
    "@/lib/env": {
      env: {
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-public-key",
      },
    },
    "@supabase/ssr": {
      createServerClient(_url, _key, { cookies }) {
        calls++;
        return {
          auth: {
            async getClaims() {
              cookies.setAll([
                {
                  name: "sb-test-auth-token.0",
                  value: missingClaims ? "" : "refreshed",
                  options: {
                    path: "/",
                    sameSite: "lax",
                    secure: true,
                    maxAge: missingClaims ? 0 : 3600,
                  },
                },
                {
                  name: "sb-test-auth-token.1",
                  value: "",
                  options: { path: "/", maxAge: 0 },
                },
              ]);
              return {
                data: missingClaims ? null : { claims: { sub: "test-user" } },
                error: null,
              };
            },
          },
          from(table) {
            assert.equal(table, "admins");
            return {
              select() {
                return this;
              },
              eq(column, value) {
                assert.equal(column, "user_id");
                assert.equal(value, "test-user");
                return this;
              },
              async maybeSingle() {
                return {
                  data: admin ? { user_id: "test-user" } : null,
                  error: null,
                };
              },
            };
          },
        };
      },
    },
  };
  const output = { exports: {} };
  new Function("require", "module", "exports", source)(
    (name) => (name in stubs ? stubs[name] : require(name)),
    output,
    output.exports,
  );
  return { run: output.exports.updateSupabaseSession, calls: () => calls };
}

function request(path) {
  return new NextRequest(`https://www.ruiztechservices.com${path}`, {
    headers: {
      cookie:
        "sb-test-auth-token.0=expired; sb-test-auth-token.1=old-chunk; preference=keep",
    },
  });
}

function assertRefreshedCookies(response) {
  const cookie = response.cookies.get("sb-test-auth-token.0");
  assert.equal(cookie?.value, "refreshed");
  assert.equal(cookie?.path, "/");
  assert.equal(cookie?.sameSite, "lax");
  assert.equal(cookie?.secure, true);
  assert.equal(cookie?.maxAge, 3600);
  assert.equal(response.cookies.get("sb-test-auth-token.1")?.maxAge, 0);
}

test("refreshed session reaches both Server Components and the browser", async () => {
  const response = await middleware().run(request("/dashboard"));
  assert.equal(response.status, 200);
  assert.match(
    response.headers.get("x-middleware-request-cookie"),
    /sb-test-auth-token.0=refreshed/,
  );
  assert.match(
    response.headers.get("x-middleware-request-cookie"),
    /preference=keep/,
  );
  assert.doesNotMatch(
    response.headers.get("x-middleware-request-cookie"),
    /expired|old-chunk/,
  );
  assertRefreshedCookies(response);
});

test("admin dashboard redirect preserves refreshed and removed cookie chunks", async () => {
  const response = await middleware({ admin: true }).run(request("/dashboard"));
  assert.equal(
    response.headers.get("location"),
    "https://www.ruiztechservices.com/admin",
  );
  assertRefreshedCookies(response);
});

test("admin denial preserves refreshed cookies and still denies access", async () => {
  const response = await middleware().run(request("/admin"));
  assert.equal(
    new URL(response.headers.get("location")).searchParams.get("auth_error"),
    "forbidden",
  );
  assertRefreshedCookies(response);
});

test("invalid session redirect clears browser cookies and retains the return path", async () => {
  const response = await middleware({ missingClaims: true }).run(
    request("/dashboard?tab=profile"),
  );
  const redirect = new URL(response.headers.get("location"));
  assert.equal(redirect.searchParams.get("auth_error"), "login_required");
  assert.equal(redirect.searchParams.get("next"), "/dashboard?tab=profile");
  assert.equal(response.cookies.get("sb-test-auth-token.0")?.maxAge, 0);
});

test("public requests do not call Supabase", async () => {
  const subject = middleware();
  const response = await subject.run(request("/services"));
  assert.equal(response.status, 200);
  assert.equal(subject.calls(), 0);
  assert.equal(response.cookies.getAll().length, 0);
});

function route(file, modules) {
  const source = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const output = { exports: {} };
  new Function("require", "module", "exports", source)(
    (name) => modules[name] ?? require(name),
    output,
    output.exports,
  );
  return output.exports;
}

function callback({ reject = false } = {}) {
  const codes = [];
  const { GET } = route("app/auth/callback/route.ts", {
    "@/lib/supabase/server": {
      createSupabaseServerClient: async () => ({
        auth: {
          async exchangeCodeForSession(code) {
            codes.push(code);
            return { error: reject ? { message: "test provider detail" } : null };
          },
        },
      }),
    },
  });
  return { GET, codes };
}

test("a Site URL return uses the same callback and never trusts a supplied home destination", async () => {
  const { middleware } = route("middleware.ts", { "@/lib/supabase/middleware": {} });
  const result = await middleware(request("/?code=sample&next=/admin&extra=ignored"));
  const url = new URL(result.headers.get("x-middleware-rewrite"));
  assert.equal(url.pathname, "/auth/callback");
  assert.deepEqual(Object.fromEntries(url.searchParams), { code: "sample", next: "/dashboard" });
  const subject = callback();
  const finish = await subject.GET(new NextRequest(url));
  assert.deepEqual(subject.codes, ["sample"]);
  assert.equal(finish.headers.get("location"), "https://www.ruiztechservices.com/dashboard");
  assert.equal(finish.headers.get("referrer-policy"), "no-referrer");
  assert.match(finish.headers.get("cache-control"), /no-store/);
});

test("the regular callback retains a local destination and strips provider details on failure", async () => {
  const path = "/auth/callback?code=sample&next=" + encodeURIComponent("/admin?filter=new");
  const response = await callback().GET(request(path));
  assert.equal(response.headers.get("location"), "https://www.ruiztechservices.com/admin?filter=new");
  for (const result of [
    await callback({ reject: true }).GET(request(path)),
    await callback().GET(request("/auth/callback?error=denied&error_description=private")),
  ]) {
    const url = new URL(result.headers.get("location"));
    assert.equal(url.pathname, "/");
    assert.equal(url.searchParams.get("auth_error"), "sign_in_failed");
    assert.doesNotMatch(url.search, /private|provider|sample/);
  }
});

test("a callback never redirects a visitor to a different origin", async () => {
  const result = await callback().GET(request("/auth/callback?code=sample&next=https://example.test"));
  assert.equal(result.headers.get("location"), "https://www.ruiztechservices.com/");
});
