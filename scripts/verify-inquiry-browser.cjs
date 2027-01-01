// Run with node scripts/verify-inquiry-browser.cjs [--screenshots] (Node 24+).
// Set CHROME_PATH if the installed Chrome binary is outside macOS Applications.
// Real Next routes, middleware, @supabase/ssr, server actions and browser UI.
// Auth and PostgREST are in memory. This cannot verify hosted OAuth or RLS.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { join } = require("node:path");
const { tmpdir } = require("node:os");
const { setTimeout: delay } = require("node:timers/promises");

const host = "127.0.0.1";
const chrome = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const screenshots = process.argv.includes("--screenshots") && fs.mkdtempSync(join(tmpdir(), "rts-shots-"));
const sessions = new Map();
const rows = [];
let privateRequests = 0;
let rejectInsert = true;
let origin;
let identity;
let useSiteUrl;
let exchanges = 0;

function signIn(id) {
  const user = { id, email: id + "@example.test", role: "authenticated", user_metadata: { full_name: "Test Customer" } };
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const encode = value => Buffer.from(JSON.stringify(value)).toString("base64url");
  // A nonfunctional signature. Only the local Auth endpoint recognizes this exact token.
  const token = [encode({ alg: "HS256" }), encode({ sub: id, exp }), "bG9jYWw"].join(".");
  sessions.set("Bearer " + token, user);
  return { access_token: token, token_type: "bearer", expires_in: 3600, refresh_token: "fixture", user };
}

async function provider(req, res) {
  const { pathname, searchParams } = new URL(req.url, origin);
  const user = sessions.get(req.headers.authorization);
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Headers", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  const send = (body, status = 200) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };
  if (req.method === "OPTIONS") return send(null, 204);
  let raw = "";
  for await (const chunk of req) raw += chunk;
  const body = raw && JSON.parse(raw);
  switch (pathname) {
    case "/auth/v1/settings":
      return send({ external: { google: true } });
    case "/auth/v1/authorize": {
      const callback = new URL(searchParams.get("redirect_to"));
      if (callback.origin !== origin || callback.pathname !== "/auth/callback" ||
          searchParams.get("provider") !== "google" || !searchParams.has("code_challenge")) {
        return send(null, 400);
      }
      // Supabase may use the site's homepage instead of the requested callback.
      // In that case the application must not rely on a preserved "next" query.
      const destination = useSiteUrl ? new URL("/", origin) : callback;
      destination.searchParams.set("code", "local-only");
      res.writeHead(302, { Location: destination.href });
      return res.end();
    }
    case "/auth/v1/token":
      if (body.auth_code !== "local-only" || !body.code_verifier) return send(null, 400);
      exchanges++;
      return send(signIn(identity));
    case "/auth/v1/user":
      return user ? send(user) : send(null, 401);
    case "/auth/v1/logout":
      sessions.delete(req.headers.authorization);
      return send(null, 204);
    case "/rest/v1/admins":
      return send(user?.id === "owner" && searchParams.get("user_id") === "eq.owner"
        ? [{ user_id: "owner" }] : []);
    case "/rest/v1/contact_submissions":
      if (req.method === "POST") {
        if (body.status !== "new" || searchParams.has("select")) return send(null, 400);
        if (rejectInsert) return send({ code: "fixture_rejection" }, 403);
        rows.unshift({ ...body, id: rows.length + 1, created_at: new Date().toISOString() });
        return send(null, 201);
      }
      privateRequests++;
      if (user?.id !== "owner") return send(null, 403);
      if (req.method === "GET") return send(rows);
      if (req.method === "PATCH") {
        const row = rows.find(item => searchParams.get("id") === "eq." + item.id);
        if (!row || Object.keys(body).join() !== "status") return send(null, 400);
        row.status = body.status;
        return send({ id: row.id });
      }
  }
  return send(null, 404);
}

async function until(check, reason) {
  const deadline = Date.now() + 15000;
  do {
    if (await check()) return;
    await delay(100);
  } while (Date.now() < deadline);
  throw new Error("Timed out waiting for " + reason);
}

// Use Chrome's built-in debugging pipe with a fresh temporary profile.
async function browser(child) {
  let counter = 0, buffer = "", sessionId;
  const pending = new Map();
  child.stdio[4].setEncoding("utf8").on("data", chunk => {
    const messages = (buffer + chunk).split("\0");
    buffer = messages.pop();
    for (const message of messages) {
      const reply = JSON.parse(message);
      pending.get(reply.id)?.(reply);
      pending.delete(reply.id);
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++counter;
    const timer = setTimeout(() => reject(new Error("Chrome timeout: " + method)), 15000);
    pending.set(id, ({ result, error }) => {
      clearTimeout(timer);
      if (error) reject(new Error(error.message));
      else resolve(result);
    });
    child.stdio[3].write(JSON.stringify({ method, params, id, sessionId }) + "\0");
  });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  ({ sessionId } = await send("Target.attachToTarget", { targetId, flatten: true }));
  const evaluate = async expression => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, returnByValue: true });
    if (exceptionDetails) throw new Error(result.description);
    return result.value;
  };
  async function waitFor(expression) {
    try {
      await until(async () => {
        try {
          return await evaluate(expression);
        } catch (error) {
          // Chrome replaces the document (and JS context) on each auth redirect.
          if (!/context was destroyed|Cannot find context/.test(error.message)) throw error;
        }
      }, expression);
    } catch (error) {
      console.error(await evaluate("[location.href, document.querySelector('[role=dialog]')?.innerText, document.body?.innerText.slice(0, 500)]"));
      throw error;
    }
  }
  async function visit(path, expression) {
    const navigation = await send("Page.navigate", { url: origin + path });
    if (navigation.errorText) throw new Error(navigation.errorText);
    await waitFor("document.readyState === 'complete' && (" + expression + ")");
  }
  const resize = width => send("Emulation.setDeviceMetricsOverride", {
    width, height: 950, deviceScaleFactor: 1, mobile: false,
  });
  async function layout(name) {
    for (const width of [320, 390, 1440]) {
      await resize(width);
      await waitFor("document.fonts.status === 'loaded'");
      await delay(150);
      if (screenshots) {
        const { data } = await send("Page.captureScreenshot", { captureBeyondViewport: true });
        fs.writeFileSync(join(screenshots, name + "-" + width + ".png"), Buffer.from(data, "base64"));
      }
      assert.equal(await evaluate("document.documentElement.scrollWidth"), width, name + " overflow");
    }
  }
  async function key(key) {
    await send("Input.dispatchKeyEvent", { type: "keyDown", key, code: key });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key, code: key });
  }
  // Dispatch a real pointer event so a covered or inaccessible link cannot pass.
  async function click(selector) {
    const target = "document.querySelector(" + JSON.stringify(selector) + ")";
    await waitFor(`${target}?.getClientRects().length`);
    await evaluate(`${target}.scrollIntoView({ block: "center", behavior: "instant" })`);
    const point = await evaluate(`(() => {
      const rect = ${target}.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    })()`);
    for (const type of ["mousePressed", "mouseReleased"]) {
      await send("Input.dispatchMouseEvent", { ...point, type, button: "left", clickCount: 1 });
    }
  }
  return { send, evaluate, waitFor, visit, layout, resize, key, click };
}

const servicePath = service => service === "tech-rescue" ? "/tech-rescue-sprint" : "/" + service;

async function navigation({ visit, layout, resize, evaluate, waitFor, key, click }, requests) {
  await visit("/", "!!document.querySelector('button.sign-in')");
  await layout("home");
  for (const mobile of [false, true]) {
    const trigger = mobile ? ".mobile-trigger" : ".menu-trigger";
    const menu = mobile ? ".mobile-nav" : "[role=menu]";
    const signIn = mobile ? ".mobile-account .sign-in" : ".desktop-account .sign-in";
    if (mobile) await resize(390);
    await click(trigger);
    await waitFor(`document.querySelector('${menu}')?.getClientRects().length`);
    for (const [service] of requests) {
      assert.ok(await evaluate(`document.querySelector('${menu} a[href="${servicePath(service)}"]')?.getClientRects().length`));
    }
    const closeMenu = async () => {
      await key("Escape");
      await waitFor(`!document.querySelector('${menu}') && document.activeElement.matches('${trigger}')`);
    };
    if (mobile) {
      await waitFor("!document.querySelector('[data-slot=sheet-content]').getAnimations().length");
    } else {
      await closeMenu();
    }
    await click(signIn);
    await waitFor("document.querySelector('[data-slot=dialog-content]')?.innerText.includes('Google')");
    await key("Escape");
    await waitFor(`!document.querySelector('[data-slot=dialog-content]') && document.activeElement.matches('${signIn}')`);
    if (mobile) await closeMenu();
  }
  console.log("Verified desktop and mobile navigation, including focus after Escape");
}

async function verify(browser) {
  const { send, evaluate, waitFor, visit, layout, key, click } = browser;
  const requests = [
    ["tech-rescue", "Kai Reed", "Our contact form goes blank on submit.", { websiteUrl: "https://example.test/contact", platform: "WordPress" }],
    ["local-tech-help", "Rae Gray", "The office printer keeps losing Wi-Fi.", { location: "Astoria" }],
    ["web-development", "Sam Lane", "We need a site for weekly class bookings.", { platform: "Next.js" }],
    ["ai-implementation", "Alex Page", "Please help us sort incoming support tickets.", { platform: "Help Scout" }],
  ];
  await navigation(browser, requests);
  const submit = "main form button[type=submit]";
  const success = "/request received/i.test(document.querySelector('main')?.innerText)";
  for (const [service, name, message, extra] of requests) {
    if (rows.length) await click('header a[href="/"]');
    const page = servicePath(service);
    await click(`#services a[href="${page}"]`);
    await waitFor(`location.pathname === "${page}" && !!document.querySelector("main h1")`);
    await layout(service);
    const link = `a[href="/contact?service=${service}"]`;
    assert.ok(await evaluate(`!!document.querySelector('main .closing-cta ${link}')`));
    await click("main header " + link);
    await waitFor(`location.pathname === "/contact" && document.querySelector('[name=service]')?.value === "${service}"`);
    if (service === "ai-implementation") await layout("contact");
    const email = service + "@example.test";
    const fields = { name, email, message, ...extra, timing: "Next month" };
    for (const [key, text] of Object.entries(fields)) {
      await evaluate(`document.querySelector('[name=${key}]').focus()`);
      await send("Input.insertText", { text });
    }
    await click("[name=privacy]");
    if (rejectInsert) {
      await click(submit);
      await waitFor("!!document.querySelector('main [role=alert]')");
      assert.equal(rows.length, 0);
      assert.equal(await evaluate("document.querySelector('[name=message]').value"), message);
      assert.equal(await evaluate("document.querySelector('[name=privacy]').checked"), true);
      const draft = await evaluate(`document.querySelector('main a[href^="mailto:"][href*="body="]').href`);
      assert.ok(new URL(draft).searchParams.get("body").includes(message));
      rejectInsert = false;
      console.log("Failed insert kept the draft and allowed retry");
    }
    await click(submit);
    await waitFor(success);
    const row = rows[0];
    assert.equal(row.name, name);
    assert.equal(row.email, email);
    assert.equal(row.status, "new");
    for (const value of [service, message, ...Object.values(extra), fields.timing, "Direct"]) {
      assert.ok(row.message.includes(value), "Missing in saved request: " + value);
    }
    console.log("Saved", service);
  }
  assert.equal(rows.length, requests.length);

  // Exercise the real auth redirect, callback session cookie and middleware.
  async function login(as, path, expected, fallback = false) {
    identity = as;
    useSiteUrl = fallback;
    const before = exchanges;
    await visit(path, "document.querySelector('[role=dialog]')?.innerText.includes('Google')");
    await evaluate("[...document.querySelectorAll('[role=dialog] button')].find(b => b.innerText.includes('Google')).click()");
    await waitFor(expected);
    assert.equal(exchanges, before + 1, "One authorization code exchange per login");
    assert.equal(await evaluate("location.href"), origin + (as === "owner" ? "/admin" : "/dashboard"));
  }
  async function signOut() {
    await click('header [aria-label="Sign out"]');
    await waitFor("location.pathname === '/' && document.readyState === 'complete' && !!document.querySelector('button.sign-in')");
    assert.equal(await evaluate("!!document.querySelector('[role=dialog]')"), false);
    assert.equal(sessions.size, 0);
  }
  const customerPage = "location.pathname === '/dashboard' && !!document.querySelector('main a[href^=\"/contact\"]')";
  await login("customer", "/dashboard", customerPage);
  await layout("customer");
  for (const [service] of requests) {
    assert.ok(await evaluate(`!!document.querySelector('main a[href="/contact?service=${service}"]')`));
  }
  await click('main a[href^="/contact?project=Project"]');
  await waitFor("document.querySelector('[name=source]')?.value === 'Project follow-up' && document.querySelector('[name=email]')?.value === 'customer@example.test'");
  assert.equal(await evaluate("document.querySelector('[name=name]').value"), "Test Customer");
  const followUp = "Please update the dates on my existing project.";
  await evaluate("document.querySelector('[name=message]').focus()");
  await send("Input.insertText", { text: followUp });
  await click("[name=privacy]");
  await click(submit);
  await waitFor(success);
  assert.equal(rows.length, requests.length + 1);
  await visit("/admin", customerPage);
  assert.equal(await evaluate("!!document.querySelector('article[aria-label^=\"Inquiry from\"]')"), false);
  assert.equal(privateRequests, 0, "An unprivileged request touched the inbox");
  await signOut();
  console.log("Protected anonymous and customer routes");

  const status = "document.querySelector('[aria-label=\"Status for Alex Page\"]')";
  const ownerPage = "location.pathname === '/admin' && !!" + status;
  await login("owner", "/admin", ownerPage);
  await layout("inbox");
  const returning = await evaluate(`document.querySelector('article[aria-label="Inquiry from Test Customer"]').innerText`);
  for (const value of ["customer@example.test", "Project follow-up", followUp]) assert.ok(returning.includes(value));
  for (const [service, name, message, extra] of requests) {
    const inbox = await evaluate(`document.querySelector('article[aria-label="Inquiry from ${name}"]').innerText`);
    if (service === "ai-implementation") assert.match(inbox, /AI implementation/i);
    for (const value of [name, service + "@example.test", message, ...Object.values(extra), "Next month", "Direct"]) {
      assert.ok(inbox.includes(value), "Missing in inbox: " + value);
    }
  }
  await evaluate(status + ".focus()");
  await key("Enter");
  await waitFor("!!document.querySelector('[role=option]')");
  await key("End");
  await delay(100);
  await key("Enter");
  await waitFor(`/replied/i.test(${status}?.innerText)`);
  for (const row of rows) assert.equal(row.status, row.name === "Alex Page" ? "replied" : "new");
  await visit("/dashboard", `location.pathname === '/admin' && /replied/i.test(${status}?.innerText)`);
  await evaluate("document.querySelector('input[type=search]').focus()");
  await send("Input.insertText", { text: "Help Scout" });
  await waitFor(`document.querySelectorAll("article").length === 1 && !!${status}`);
  await evaluate(`[...document.querySelectorAll('[aria-label="Filter by status"] button')].find(b => /^new/i.test(b.innerText)).click()`);
  await waitFor("document.querySelector('main').innerText.includes('No inquiries match')");
  await signOut();
  assert.equal(await evaluate("document.querySelectorAll('article[aria-label^=\"Inquiry from\"]').length"), 0);
  console.log("Verified request details, admin status, search, filters and sign-out in the local fixture");

  const readsBefore = privateRequests;
  await login("customer", "/dashboard", customerPage, true);
  assert.equal(privateRequests, readsBefore, "Homepage fallback exposed the inbox to a customer");
  await signOut();
  await login("owner", "/admin", ownerPage, true);
  await signOut();
  console.log("Verified both roles via /auth/callback and the homepage fallback, with clean final URLs");
}

async function run() {
  const root = join(__dirname, "..");
  const temp = fs.mkdtempSync(join(tmpdir(), "rts-browser-"));
  const dir = join(temp, "app-copy");
  fs.mkdirSync(dir);
  const api = http.createServer(provider);
  const children = [];
  try {
    for (const file of ["app", "components", "hooks", "lib", "public", "middleware.ts",
      "next.config.ts", "tsconfig.json", "postcss.config.mjs", "package.json", "package-lock.json"]) {
      fs.cpSync(join(root, file), join(dir, file), { recursive: true });
    }
    fs.symlinkSync(join(root, "node_modules"), join(dir, "node_modules"), "dir");
    const port = http.createServer().listen(0, host);
    await once(port, "listening");
    const appPort = port.address().port;
    // Middleware redirects normalize 127.0.0.1 to localhost.
    origin = "http://localhost:" + appPort;
    api.listen(0, host);
    await once(api, "listening");
    const apiUrl = "http://" + host + ":" + api.address().port;
    port.close();
    // Do not inherit a checkout's .env files, provider keys or registry config.
    // Keep Next's optional npm version check off the network too.
    const env = {
      HOME: temp, PATH: process.env.PATH, CI: "1", NEXT_TELEMETRY_DISABLED: "1",
      NEXT_PUBLIC_SUPABASE_URL: apiUrl, NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-only",
      NODE_USE_ENV_PROXY: "1", HTTPS_PROXY: "http://127.0.0.1:1", NO_PROXY: "localhost,127.0.0.1",
      npm_config_registry: apiUrl, npm_config_offline: "true", npm_config_update_notifier: "false",
    };
    const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-H", host, "-p", String(appPort)],
      { cwd: dir, env, stdio: ["ignore", "pipe", "inherit"] });
    children.push(next);
    let output = "";
    next.stdout.on("data", chunk => { output += chunk; });
    await until(() => {
      if (next.exitCode !== null) throw new Error("Next stopped: " + output);
      return output.includes("Ready in");
    }, "Next startup");
    assert.equal((await fetch(origin + "/contact", { signal: AbortSignal.timeout(30000) })).status, 200);
    const child = spawn(chrome, [
      "--headless", "--no-first-run", "--no-default-browser-check", "--disable-background-networking",
      "--disable-extensions", "--disable-sync", "--disable-component-update",
      "--no-proxy-server", "--use-mock-keychain", "--disable-gpu",
      "--host-resolver-rules=MAP localhost 127.0.0.1, MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
      "--user-data-dir=" + join(temp, "chrome"), "--remote-debugging-pipe", "about:blank",
    ], { cwd: temp, env, stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });
    children.push(child);
    await once(child, "spawn");
    await verify(await browser(child));
  } finally {
    if (screenshots) console.log("Screenshots in", screenshots);
    for (const child of children.reverse()) {
      if (child.kill()) await once(child, "exit");
    }
    api.close();
    fs.rmSync(temp, { recursive: true, force: true, maxRetries: 3 });
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
