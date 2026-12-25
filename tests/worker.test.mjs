import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import worker from "../worker/src/worker.js";

const origin = "https://quiz.example.test";
const signupDatabase = "https://dash.cloudflare.com/test-account/workers/d1/databases/test-database/studio";
const initialMigration = readFileSync(new URL("../worker/migrations/0001_create_signups.sql", import.meta.url), "utf8");
const mustHavesMigration = readFileSync(new URL("../worker/migrations/0002_add_signup_must_haves.sql", import.meta.url), "utf8");
const customMustHaveMigration = readFileSync(new URL("../worker/migrations/0003_add_signup_custom_must_have.sql", import.meta.url), "utf8");
const requestIp = "192.0.2.100";
const signup = {
  name: " Jordan Lee ",
  email: "JORDAN@example.com",
  phone: "555-010-0200",
  buyerType: "The “Coffee’s Out Back” Buyer",
  mustHaves: ["outdoors", "office"],
  consent: true
};

function fixture(t) {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  db.exec(initialMigration + mustHavesMigration + customMustHaveMigration);
  const alerts = [];
  const pending = [];
  const env = {
    DB: {
      prepare(sql) {
        return {
          bind(...values) {
            return { first: async () => db.prepare(sql).get(...values) };
          }
        };
      }
    },
    SIGNUP_RATE_LIMIT: { limit: async () => ({ success: true }) },
    SIGNUP_ALERT_FROM: "quiz@alerts.example.com",
    SIGNUP_ALERT_TO: "owner@example.com",
    SIGNUP_ALERT_DB_URL: signupDatabase,
    SIGNUP_ALERTS: { send: async message => alerts.push(message) }
  };
  const ctx = { waitUntil: promise => pending.push(promise) };
  const rows = () => db.prepare(
    "SELECT name, email, phone, buyer_type, consent, must_haves, custom_must_have FROM signups"
  ).all().map(row => ({ ...row }));

  function submit(data, headers = {}) {
    const request = new Request(origin + "/api/signup", {
      method: "POST",
      body: typeof data === "string" ? data : JSON.stringify(data),
      headers: { Origin: origin, "Content-Type": "application/json; charset=utf-8", "CF-Connecting-IP": requestIp, ...headers }
    });
    return worker.fetch(request, env, ctx);
  }
  return { submit, rows, alerts, pending, env };
}

test("valid sign-up saves to the migrated database and schedules one private alert", async t => {
  const { submit, rows, alerts, pending, env } = fixture(t);
  const limiter = t.mock.method(env.SIGNUP_RATE_LIMIT, "limit", async () => ({ success: true }));
  const customMustHave = "Fenced yard & a <quiet porch>\nBedroom on the main floor";
  const response = await submit({
    ...signup, mustHaves: [...signup.mustHaves, "laundry", "air-conditioning"], customMustHave: " " + customMustHave + " "
  });
  assert.equal(response.status, 201);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.deepEqual(await response.json(), { ok: true });
  assert.deepEqual(rows(), [{
    name: "Jordan Lee",
    email: "jordan@example.com",
    phone: "555-010-0200",
    buyer_type: signup.buyerType,
    consent: 1,
    must_haves: '["office","outdoors","laundry","air-conditioning"]',
    custom_must_have: customMustHave
  }]);
  assert.equal(limiter.mock.callCount(), 1);
  assert.deepEqual(limiter.mock.calls[0].arguments, [{ key: requestIp }]);
  assert.equal(pending.length, 1);
  await Promise.all(pending);
  assert.equal(alerts.length, 1);
  assert.equal(alerts[0].to, "owner@example.com");
  assert.equal(alerts[0].from, "quiz@alerts.example.com");
  assert.equal(alerts[0].subject, "New OH! buyer signup");
  assert.match(alerts[0].text, /OH! Open House Buyer Quiz/);
  assert.match(alerts[0].text, /Name · Jordan Lee\nEmail · jordan@example\.com/);
  assert.ok(alerts[0].text.includes("Buyer type · " + signup.buyerType));
  assert.match(alerts[0].text, /Housing must-haves\n- Home office\n- Outdoor space\n- Laundry room\n- Air conditioning/);
  assert.ok(alerts[0].text.includes("Custom must-have\n" + customMustHave));
  assert.match(alerts[0].text, /Signed up · .+ E[SD]T\n/);
  assert.match(alerts[0].text, /Signup ID · 1\n/);
  assert.ok(alerts[0].text.endsWith(signupDatabase));
  assert.match(alerts[0].html, /href="mailto:jordan@example\.com"/);
  assert.match(alerts[0].html, /<li>Home office<\/li><li>Outdoor space<\/li>/);
  assert.match(alerts[0].html, /<li>Laundry room<\/li><li>Air conditioning<\/li>/);
  assert.match(alerts[0].html, /Fenced yard &amp; a &lt;quiet porch&gt;<br>Bedroom on the main floor/);
  assert.doesNotMatch(alerts[0].text + alerts[0].html, /555-010-0200/);
});

test("the preferences migrations preserve existing rows and older inserts", t => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  db.exec(initialMigration);
  const oldInsert = db.prepare("INSERT INTO signups (name, email, consent) VALUES (?1, ?2, 1)");
  oldInsert.run("Earlier Buyer", "earlier@example.com");
  db.exec(mustHavesMigration);
  db.prepare("UPDATE signups SET must_haves = ?").run('["office"]');
  db.exec(customMustHaveMigration);
  oldInsert.run("Older Client", "older-client@example.com");
  const rows = db.prepare("SELECT name, must_haves, custom_must_have FROM signups ORDER BY id").all();
  assert.deepEqual(rows.map(row => [row.name, row.must_haves, row.custom_must_have]), [
    ["Earlier Buyer", '["office"]', ""], ["Older Client", "[]", ""]
  ]);
});

test("the lead email renders a buyer name as text and handles a blank checklist", async t => {
  const { submit, alerts, pending } = fixture(t);
  const name = "Jordan & Crew <West>";
  assert.equal((await submit({ ...signup, name, email: "jordan+west@example.com", mustHaves: [] })).status, 201);
  await Promise.all(pending);
  assert.ok(alerts[0].text.includes(name));
  assert.ok(alerts[0].html.includes("Jordan &amp; Crew &lt;West&gt;"));
  assert.ok(alerts[0].html.includes('href="mailto:jordan%2Bwest@example.com"'));
  assert.ok(!alerts[0].html.includes(name));
  assert.match(alerts[0].html, /<li>Open to suggestions\.<\/li>/);
  assert.doesNotMatch(alerts[0].html, /Custom must-have/);
});

test("a custom must-have can be the only preference", async t => {
  const { submit, rows, alerts, pending } = fixture(t);
  const customMustHave = "庭".repeat(200);
  assert.equal((await submit({ ...signup, mustHaves: [], customMustHave })).status, 201);
  assert.equal(rows()[0].custom_must_have, customMustHave);
  await Promise.all(pending);
  assert.ok(alerts[0].text.includes(customMustHave));
  assert.doesNotMatch(alerts[0].text, /Open to suggestions/);
});

test("a signup with an unrecognized buyer type saves and emails a neutral summary", async t => {
  const { submit, rows, alerts, pending } = fixture(t);
  const buyerType = "Custom buyer title";
  assert.equal((await submit({ ...signup, buyerType })).status, 201);
  assert.equal(rows()[0].buyer_type, buyerType);
  await Promise.all(pending);
  assert.match(alerts[0].text, /Buyer type · Unavailable/);
  assert.ok(!alerts[0].text.includes(buyerType));
});

test("phone, buyer type, and alert config can be absent", async t => {
  const { submit, rows, env, pending } = fixture(t);
  delete env.SIGNUP_ALERT_TO;
  const response = await submit({ name: "Jordan Lee", email: "jordan@example.com", consent: true });
  assert.equal(response.status, 201);
  assert.equal(rows()[0].phone, null);
  assert.equal(rows()[0].buyer_type, null);
  assert.equal(rows()[0].must_haves, "[]");
  assert.equal(rows()[0].custom_must_have, "");
  assert.equal(pending.length, 0);
});

test("invalid and bot-trapped sign-ups neither write nor send", async t => {
  const { submit, rows, alerts, pending } = fixture(t);
  const cases = [
    ["malformed JSON", "{", {}, 400],
    ["non-object JSON", "null", {}, 400],
    ["missing consent", { ...signup, consent: false }, {}, 400],
    ["invalid email", { ...signup, email: "jordan" }, {}, 400],
    ["invalid phone", { ...signup, phone: "bad" }, {}, 400],
    ["invalid checklist", { ...signup, mustHaves: "office" }, {}, 400],
    ["unknown checklist choice", { ...signup, mustHaves: ["office", "custom"] }, {}, 400],
    ["invalid custom must-have type", { ...signup, customMustHave: { text: "Fenced yard" } }, {}, 400],
    ["overlong custom must-have", { ...signup, customMustHave: "a".repeat(201) }, {}, 400],
    ["cross-origin", signup, { Origin: "https://other.example.test" }, 403],
    ["opaque origin", signup, { Origin: "null" }, 403],
    ["non-JSON", signup, { "Content-Type": "text/plain" }, 415],
    ["oversized UTF-8 body", { ...signup, note: "界".repeat(800) }, {}, 413],
    ["filled bot trap", { ...signup, website: "test" }, {}, 200]
  ];
  for (const [name, data, headers, expected] of cases) {
    assert.equal((await submit(data, headers)).status, expected, name);
  }
  assert.deepEqual(rows(), []);
  assert.deepEqual(alerts, []);
  assert.deepEqual(pending, []);
});

test("a rate-limited signup stops before reading the body or touching the database and email", async t => {
  const { submit, env, rows, alerts, pending } = fixture(t);
  const limiter = t.mock.method(env.SIGNUP_RATE_LIMIT, "limit", async () => ({ success: false }));
  const readBody = t.mock.method(Request.prototype, "arrayBuffer");
  const prepare = t.mock.method(env.DB, "prepare");
  const response = await submit("{");
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("Retry-After"), "60");
  assert.match((await response.json()).error, /Give it a minute and try again/);
  assert.deepEqual(limiter.mock.calls[0].arguments, [{ key: requestIp }]);
  assert.equal(readBody.mock.callCount(), 0);
  assert.equal(prepare.mock.callCount(), 0);
  assert.deepEqual(rows(), []);
  assert.deepEqual(alerts, []);
  assert.deepEqual(pending, []);
});

test("an unavailable limiter stops the signup before it can be saved", async t => {
  const { submit, env, rows, pending } = fixture(t);
  delete env.SIGNUP_RATE_LIMIT;
  const log = t.mock.method(console, "error", () => {});
  assert.equal((await submit(signup)).status, 503);
  assert.deepEqual(log.mock.calls[0].arguments, ["signup rate limit unavailable"]);
  assert.deepEqual(rows(), []);
  assert.deepEqual(pending, []);
});

test("database failure rejects the sign-up without scheduling an alert", async t => {
  const { submit, env, pending } = fixture(t);
  const log = t.mock.method(console, "error", () => {});
  env.DB.prepare = () => { throw new Error("internal database detail"); };
  assert.equal((await submit(signup)).status, 500);
  assert.equal(pending.length, 0);
  assert.deepEqual(log.mock.calls[0].arguments, ["signup insert failed"]);
});

test("an email failure leaves the successful sign-up in the database", async t => {
  const { submit, env, rows, pending } = fixture(t);
  const log = t.mock.method(console, "error", () => {});
  env.SIGNUP_ALERTS.send = async () => {
    throw Object.assign(new Error("internal mail detail"), { code: "E_RECIPIENT_NOT_ALLOWED" });
  };
  assert.equal((await submit(signup)).status, 201);
  await Promise.all(pending);
  assert.equal(rows().length, 1);
  assert.deepEqual(log.mock.calls[0].arguments, ["signup alert failed", "E_RECIPIENT_NOT_ALLOWED"]);
});

test("the public Worker exposes no sign-up read route", async () => {
  const list = await worker.fetch(new Request(origin + "/api/signups"), {});
  const signupGet = await worker.fetch(new Request(origin + "/api/signup"), {});
  assert.equal(list.status, 404);
  assert.equal(signupGet.status, 405);
  assert.equal(signupGet.headers.get("Allow"), "POST");
});
