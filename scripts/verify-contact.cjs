const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

// Load the actual TS modules with only network/framework boundaries stubbed.
function load(file, stubs = {}) {
  const filename = path.resolve(file);
  const source = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const output = { exports: {} };
  new Function("require", "module", "exports", source)(
    (name) => (name in stubs ? stubs[name] : require(name)),
    output,
    output.exports,
  );
  return output.exports;
}
const schema = load("lib/forms/contactSchema.ts");
const site = load("lib/content/site.ts");
const email = load("lib/forms/contactEmail.ts", {
  "./contactSchema": schema,
  "@/lib/content/site": site,
});
const valid = {
  name: "Test Visitor",
  email: "visitor@example.com",
  service: "tech-rescue",
  websiteUrl: "https://example.com/contact",
  message: "The contact form shows an error when submitted.",
  privacy: "accepted",
};
function form(changes = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries({ ...valid, ...changes }))
    if (value !== undefined) data.set(key, value);
  return data;
}
for (const [name, changes] of [
  ["missing message", { message: undefined }],
  ["whitespace message", { message: "   " }],
  ["blank name", { name: "  " }],
  ["invalid email", { email: "a@" }],
  ["oversized message", { message: "x".repeat(5001) }],
  ["unknown service", { service: "admin" }],
  ["honeypot", { companyWebsite: "spam.example" }],
  ["unacknowledged privacy", { privacy: undefined }],
  ["incomplete URL", { websiteUrl: "https://" }],
  ["missing rescue URL", { websiteUrl: "" }],
  ["unsafe URL scheme", { websiteUrl: "javascript:alert(1)" }],
  ["URL credentials", { websiteUrl: "https://secret:password@example.com" }],
  [
    "uploaded file instead of text",
    { message: new Blob(["not a plain message"]) },
  ],
]) {
  test(`rejects ${name}`, () =>
    assert.equal(schema.parseContactForm(form(changes)).success, false));
  test(`email submission rejects ${name} before preparing a link`, () => {
    const result = email.prepareContactEmail(form(changes));
    assert.equal(result.success, false);
    assert.equal(result.href, undefined);
    assert.ok(result.error);
  });
}

test("validated email keeps normalized details, request context, and special characters", () => {
  const result = email.prepareContactEmail(
    form({
      name: "  Test Visitor  ",
      email: "Visitor@Example.COM",
      source: "just-tools",
      message:
        "The form fails with an ampersand & a question mark? Please check.",
    }),
  );
  assert.equal(result.success, true);
  const url = new URL(result.href);
  assert.equal(url.protocol, "mailto:");
  assert.equal(url.pathname, "service_team@ruiztechservices.com");
  assert.equal(url.searchParams.get("subject"), "Website inquiry: tech-rescue");
  assert.equal(url.searchParams.get("body"), result.body);
  assert.match(
    result.body,
    /^Name: Test Visitor\nReply to: visitor@example.com\n/,
  );
  assert.match(
    result.body,
    /Inquiry context: just-tools\n\nThe form fails with an ampersand & a question mark\?/,
  );
});

test("email submission for local support does not require a website", () => {
  assert.equal(
    email.prepareContactEmail(
      form({ service: "local-tech-help", websiteUrl: "" }),
    ).success,
    true,
  );
});

test("normalizes names/email and keeps inquiry context", () => {
  const result = schema.parseContactForm(
    form({
      name: "  Test Visitor  ",
      email: "Visitor@Example.COM",
      source: "just-tools",
    }),
  );
  assert.equal(result.success, true);
  assert.equal(result.data.name, "Test Visitor");
  assert.equal(result.data.email, "visitor@example.com");
  assert.match(
    schema.formatContactMessage(result.data),
    /Inquiry context: just-tools/,
  );
});
test("local support does not require a website", () =>
  assert.equal(
    schema.parseContactForm(
      form({ service: "local-tech-help", websiteUrl: "" }),
    ).success,
    true,
  ));

function contactActions(error) {
  const submissions = [];
  const module = load("lib/actions/contact.ts", {
    "@/lib/supabase": {
      supabase: {
        from(table) {
          assert.equal(table, "contact_submissions");
          return {
            insert(row) {
              submissions.push(row);
              assert.equal(row.status, "new");
              return { abortSignal: async () => ({ error }) };
            },
          };
        },
      },
    },
    "@/lib/forms/contactSchema": schema,
    "next/headers": { headers: async () => new Headers() },
    "next/navigation": {
      redirect() {
        throw new Error("unexpected redirect");
      },
    },
  });
  return { module, submissions, writes: () => submissions.length };
}
for (const [service, details] of [
  ["tech-rescue", { websiteUrl: valid.websiteUrl, platform: "Vercel" }],
  ["local-tech-help", { location: "Fordham, Bronx" }],
  ["web-development", { platform: "Next.js" }],
  ["ai-implementation", { platform: "Gmail, Sheets" }],
  ["general", {}],
]) {
  test(`${service} is available and retains its details in the inbox and email`, async () => {
    assert.ok(site.serviceOptions.some((option) => option.value === service));
    const data = form({
      service,
      websiteUrl: undefined,
      ...details,
      source: "Follow-up",
      timing: "Weekdays",
      email: "Visitor@Example.com",
    });
    const actions = contactActions(null);
    const result = await actions.module.submitContactForm({}, data);
    assert.equal(result.success, true);
    assert.equal(actions.writes(), 1);
    const [row] = actions.submissions;
    assert.equal(row.name, valid.name);
    assert.equal(row.email, valid.email);
    assert.ok(row.message.endsWith(`--- REQUEST ---\n${valid.message}`));

    const draft = email.prepareContactEmail(data);
    assert.equal(draft.success, true);
    for (const body of [row.message, draft.body]) {
      assert.ok(body.includes(`Service: ${service}\n`));
      assert.ok(body.includes("Inquiry context: Follow-up"));
      assert.ok(body.includes("Weekdays"));
      assert.ok(body.includes(valid.message));
      for (const detail of Object.values(details))
        assert.ok(body.includes(detail));
    }
  });
}

test("invalid requests never reach the database", async () => {
  const actions = contactActions(null);
  const result = await actions.module.submitContactForm(
    {},
    form({ message: "" }),
  );
  assert.equal(result.success, false);
  assert.equal(actions.writes(), 0);
});
test("contact success needs insert only, without inbox readback", async () => {
  const actions = contactActions(null);
  const result = await actions.module.submitContactForm({}, form());
  assert.equal(result.success, true);
  assert.equal(actions.writes(), 1);
});
test("an unavailable database never returns a false success", async () => {
  const actions = contactActions({ code: "unavailable" });
  const result = await actions.module.submitContactForm({}, form());
  assert.equal(result.success, false);
  assert.match(result.error, /email/);
});
test("non-admins cannot use any inbox action", async () => {
  const actions = load("lib/actions/admin-contact.ts", {
    "@/lib/auth/admin": { requireAdminUser: async () => ({ ok: false }) },
    "next/cache": {
      revalidatePath() {
        throw new Error("unauthorized cache mutation");
      },
    },
  });
  assert.equal((await actions.getContactSubmissions()).data, null);
  assert.equal(
    (await actions.updateContactSubmissionStatus(1, "read")).success,
    false,
  );
  assert.equal((await actions.deleteContactSubmission(1)).success, false);
});
