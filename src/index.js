// KillThePeople.org Worker — static assets + JSON API.
// Storage: KV "SUBMISSIONS" for reader submissions (D1 binding "DB" is used
// opportunistically if present; the read dataset is served from the embedded,
// sourced seed in ./data.js which is also written to D1 by scripts/seed.sql
// when a D1 slot is available). This keeps the site fully functional on the
// free plan even while the account's D1 quota is exhausted.
import { ENTITIES, CASES, INDUSTRIES, LOBBYING, GRAPH, LIBRARY_INDEX, UPDATED } from "./data.js";

const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60" };
const SECURITY = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
};
function json(obj, status = 200, extra = {}) {
  return new Response(JSON.stringify(obj), { status, headers: { ...JSON_HEADERS, ...SECURITY, ...extra } });
}
function esc(s = "") { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

const INDEX = LIBRARY_INDEX();
function searchIndex(q, type, category) {
  const needle = (q || "").trim().toLowerCase();
  return INDEX.filter(it => {
    if (type && it.kind !== type && it.type !== type) return false;
    if (category && it.category !== category) return false;
    if (!needle) return true;
    const hay = (it.title + " " + it.desc + " " + it.type + " " + it.category).toLowerCase();
    return needle.split(/\s+/).every(w => hay.includes(w));
  });
}

function validateSubmission(body) {
  const errors = [];
  const kinds = ["correction", "source", "contact", "tip"];
  if (!kinds.includes(body.kind)) errors.push("kind must be correction, source, contact or tip");
  const subject = String(body.subject || "").trim();
  const message = String(body.message || "").trim();
  if (subject.length < 3 || subject.length > 200) errors.push("subject must be 3–200 characters");
  if (message.length < 10 || message.length > 5000) errors.push("message must be 10–5000 characters");
  if (body.url) {
    try { const u = new URL(body.url); if (!["http:", "https:"].includes(u.protocol)) errors.push("url must be http(s)"); }
    catch { errors.push("url is not a valid URL"); }
  }
  if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(body.email).slice(0, 254))) errors.push("email looks invalid");
  if (body.website) errors.push("spam"); // honeypot field
  return errors;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // www -> apex
    if (url.hostname === "www.killthepeople.org") {
      url.hostname = "killthepeople.org";
      return Response.redirect(url.toString(), 301);
    }
    const path = url.pathname;

    if (path === "/api/health") return json({ ok: true, service: "killthepeople-org", updated: UPDATED, kv: !!env.SUBMISSIONS, d1: !!env.DB });

    if (path === "/api/stats") return json({
      entities: ENTITIES.length, cases: CASES.length, industries: INDUSTRIES.length,
      graphNodes: GRAPH.nodes.length, graphEdges: GRAPH.edges.length,
      lobbyingYear: LOBBYING.year, federalLobbying2024: LOBBYING.totalFederal, updated: UPDATED });

    if (path === "/api/search") {
      const items = searchIndex(url.searchParams.get("q") || "", url.searchParams.get("type") || "", url.searchParams.get("category") || "");
      return json({ count: items.length, items: items.slice(0, 100) });
    }
    if (path === "/api/entities") {
      const type = url.searchParams.get("type") || "", cat = url.searchParams.get("category") || "";
      const list = ENTITIES.filter(e => (!type || e.type === type) && (!cat || e.category === cat));
      return json({ count: list.length, items: list });
    }
    const entMatch = path.match(/^\/api\/entities\/([^/]+)$/);
    if (entMatch) {
      const e = ENTITIES.find(x => x.slug === entMatch[1]);
      return e ? json(e) : json({ error: "not found" }, 404);
    }
    if (path === "/api/cases") return json({ count: CASES.length, items: CASES });
    const caseMatch = path.match(/^\/api\/cases\/([^/]+)$/);
    if (caseMatch) {
      const c = CASES.find(x => x.slug === caseMatch[1]);
      return c ? json(c) : json({ error: "not found" }, 404);
    }
    if (path === "/api/lobbying") return json(LOBBYING);
    if (path === "/api/graph") return json(GRAPH);

    if (path === "/api/submissions" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return json({ error: "invalid JSON" }, 400); }
      if (body.website) return json({ ok: true, id: "received" }); // honeypot: silently accept
      const errors = validateSubmission(body);
      if (errors.length && errors[0] !== "spam") return json({ error: errors.join("; ") }, 400);
      const id = crypto.randomUUID();
      const record = {
        id, kind: body.kind, subject: esc(String(body.subject).trim()).slice(0, 200),
        message: String(body.message).trim().slice(0, 5000),
        name: String(body.name || "").trim().slice(0, 120) || null,
        email: String(body.email || "").trim().slice(0, 254) || null,
        url: body.url ? String(body.url).slice(0, 500) : null,
        page: String(body.page || "").slice(0, 300) || null,
        createdAt: new Date().toISOString(), status: "new",
        ua: (request.headers.get("user-agent") || "").slice(0, 200),
      };
      if (env.DB) {
        try {
          await env.DB.prepare("INSERT INTO submissions (id,kind,subject,message,name,email,url,page,status,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
            .bind(record.id, record.kind, record.subject, record.message, record.name, record.email, record.url, record.page, record.status, record.createdAt).run();
        } catch { /* fall through to KV */ }
      }
      if (env.SUBMISSIONS) {
        await env.SUBMISSIONS.put("submission:" + record.createdAt + ":" + id, JSON.stringify(record), { metadata: { kind: record.kind } });
        return json({ ok: true, id }, 201);
      }
      if (env.DB) return json({ ok: true, id }, 201);
      return json({ error: "Submissions storage is not configured on this deployment yet." }, 503);
    }

    if (path === "/api/admin/submissions") {
      if (!env.ADMIN_TOKEN) return json({ error: "admin not configured" }, 503);
      const auth = request.headers.get("authorization") || "";
      if (auth !== "Bearer " + env.ADMIN_TOKEN) return json({ error: "unauthorized" }, 401);
      const out = [];
      if (env.SUBMISSIONS) {
        let cursor;
        do {
          const page = await env.SUBMISSIONS.list({ prefix: "submission:", cursor, limit: 100 });
          for (const k of page.keys) { const v = await env.SUBMISSIONS.get(k.name); if (v) out.push(JSON.parse(v)); }
          cursor = page.complete ? null : page.cursor;
        } while (cursor && out.length < 500);
      }
      if (env.DB) { try { const r = await env.DB.prepare("SELECT * FROM submissions ORDER BY created_at DESC LIMIT 200").all(); out.push(...(r.results || [])); } catch {} }
      out.sort((a, b) => String(b.createdAt || b.created_at || "").localeCompare(String(a.createdAt || a.created_at || "")));
      return json({ count: out.length, items: out.slice(0, 200) }, 200, { "cache-control": "no-store" });
    }

    if (path.startsWith("/api/")) return json({ error: "not found" }, 404);

    // Static assets
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("killthepeople.org — assets binding missing", { status: 500, headers: SECURITY });
  }
};
