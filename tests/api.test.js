import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

function fakeEnv(extra = {}) {
  const store = new Map();
  const SUBMISSIONS = {
    async put(k, v) { store.set(k, v); },
    async get(k) { return store.get(k) || null; },
    async list({ prefix }) { const keys = [...store.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })); return { keys, complete: true, cursor: "" }; },
  };
  return { SUBMISSIONS, store, ...extra };
}
const req = (path, init) => new Request("https://killthepeople.org" + path, init);

test("health reports kv presence", async () => {
  const r = await worker.fetch(req("/api/health"), fakeEnv());
  const j = await r.json();
  assert.equal(j.ok, true); assert.equal(j.kv, true);
});

test("search finds PFAS and respects category", async () => {
  const env = fakeEnv();
  const r = await worker.fetch(req("/api/search?q=PFAS&category=chemicals-plastics"), env);
  const j = await r.json();
  assert.ok(j.count >= 1);
  assert.ok(j.items.some(i => i.title.includes("PFAS")));
});

test("entity and case detail endpoints", async () => {
  const env = fakeEnv();
  const e = await (await worker.fetch(req("/api/entities/purdue-pharma"), env)).json();
  assert.match(e.name, /Purdue/);
  const c = await (await worker.fetch(req("/api/cases/tobacco-playbook"), env)).json();
  assert.ok(Array.isArray(c.timeline) && c.timeline.length >= 3);
  const missing = await worker.fetch(req("/api/entities/nope"), env);
  assert.equal(missing.status, 404);
});

test("graph and lobbying payloads are sourced", async () => {
  const env = fakeEnv();
  const g = await (await worker.fetch(req("/api/graph"), env)).json();
  assert.ok(g.edges.every(e => e.u && e.u.startsWith("http")), "every edge has a source URL");
  const l = await (await worker.fetch(req("/api/lobbying"), env)).json();
  assert.equal(l.year, 2024);
  assert.ok(l.topIndustries[0].amount > l.topIndustries[1].amount);
});

test("submission validation and storage", async () => {
  const env = fakeEnv();
  const bad = await worker.fetch(req("/api/submissions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "correction", subject: "x", message: "short" }) }), env);
  assert.equal(bad.status, 400);
  const good = await worker.fetch(req("/api/submissions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "correction", subject: "Correction: PFAS figure", message: "The settlement figure should cite the court approval release, which I link here for verification." }) }), env);
  assert.equal(good.status, 201);
  assert.equal(env.store.size, 1);
});

test("honeypot silently accepted, admin requires token", async () => {
  const env = fakeEnv({ ADMIN_TOKEN: "test-token-123" });
  const hp = await worker.fetch(req("/api/submissions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "contact", subject: "Hello there", message: "A long enough message here.", website: "http://spam.example" }) }), env);
  assert.equal(hp.status, 200);
  assert.equal(env.store.size, 0);
  const unauth = await worker.fetch(req("/api/admin/submissions"), env);
  assert.equal(unauth.status, 401);
  const ok = await worker.fetch(req("/api/admin/submissions", { headers: { Authorization: "Bearer test-token-123" } }), env);
  assert.equal(ok.status, 200);
});

test("www redirects to apex", async () => {
  const r = await worker.fetch(new Request("https://www.killthepeople.org/lobbying/"), fakeEnv());
  assert.equal(r.status, 301);
  assert.match(r.headers.get("location"), /^https:\/\/killthepeople\.org\/lobbying\/$/);
});
