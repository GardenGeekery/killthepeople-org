// KillThePeople.org client: library search, entity filter, money map, forms, admin.
(function(){
  "use strict";
  const $ = (s, r=document) => r.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  // --- Library search (API with embedded fallback) ---
  const libQ = $("#libQ"), libKind = $("#libKind"), libCat = $("#libCat"), libResults = $("#libResults"), libCount = $("#libCount");
  let indexCache = null;
  async function loadIndex() {
    if (indexCache) return indexCache;
    try { const r = await fetch("/api/search?q="); if (r.ok) { const j = await r.json(); indexCache = j.items; return indexCache; } } catch {}
    const r = await fetch("/data-index.json"); indexCache = await r.json(); return indexCache;
  }
  function renderLib(items) {
    if (!libResults) return;
    libCount.textContent = items.length + " record(s)";
    libResults.innerHTML = items.length ? items.map(it =>
      `<a class="card" href="${esc(it.url)}"><p class="kicker">${esc(it.kind)} · ${esc(it.type)} · ${esc(it.evidence)}</p><h3>${esc(it.title)}</h3><p>${esc(it.desc)}</p></a>`).join("")
      : `<p class="muted">No records match. Try a broader term — e.g. “lead”, “PFAS”, “lobbying”.</p>`;
  }
  async function runLib() {
    if (!libResults) return;
    const items = await loadIndex();
    const q = (libQ.value || "").toLowerCase().trim();
    const words = q.split(/\s+/).filter(Boolean);
    const filtered = items.filter(it => {
      if (libKind.value && it.kind !== libKind.value) return false;
      if (libCat.value && it.category !== libCat.value) return false;
      if (!words.length) return true;
      const hay = (it.title + " " + it.desc + " " + it.type + " " + it.category + " " + it.evidence).toLowerCase();
      return words.every(w => hay.includes(w));
    });
    renderLib(filtered);
  }
  if (libResults) {
    const params = new URLSearchParams(location.search);
    if (params.get("q")) libQ.value = params.get("q");
    ["input","change"].forEach(ev => { libQ.addEventListener(ev, runLib); libKind.addEventListener(ev, runLib); libCat.addEventListener(ev, runLib); });
    runLib();
  }

  // --- Entity grid filter ---
  const entType = $("#entType"), entCat = $("#entCat"), entQ = $("#entQ"), entGrid = $("#entGrid"), entCount = $("#entCount");
  // Cards carry data-search; type/category filtering uses embedded index lookup by href slug.
  let entIndexBySlug = null;
  async function entFilter() {
    if (!entGrid) return;
    if (!entIndexBySlug) { const items = await loadIndex(); entIndexBySlug = Object.fromEntries(items.filter(i=>i.kind==="Entity").map(i=>[i.slug,i])); }
    const q = (entQ.value || "").toLowerCase(); let n = 0;
    entGrid.querySelectorAll(".ent-card").forEach(card => {
      const href = card.getAttribute("href") || "";
      const slug = href.replace("/entities/","").replace("/","");
      const meta = entIndexBySlug[slug] || {};
      const okType = !entType.value || meta.type === entType.value;
      const okCat = !entCat.value || meta.category === entCat.value;
      const okQ = !q || (card.dataset.search || "").includes(q);
      const show = okType && okCat && okQ;
      card.style.display = show ? "" : "none"; if (show) n++;
    });
    if (entCount) entCount.textContent = n + " profile(s) shown";
  }
  if (entGrid) { [entType, entCat, entQ].forEach(el => el && el.addEventListener("input", entFilter)); entFilter(); }

  // --- Follow-the-money map ---
  const svg = $("#moneyMap"), detail = $("#mapDetail"), graphEl = $("#graphData");
  if (svg && graphEl) {
    const G = JSON.parse(graphEl.textContent);
    const NS = "http://www.w3.org/2000/svg";
    const byId = Object.fromEntries(G.nodes.map(n => [n.id, n]));
    const kindColor = k => k === "settlement" || k === "direct-financial" ? "#e4572e" : k === "lobbying" ? "#e8a33d" : "#8a7f6d";
    const kindDash = k => k === "membership" || k === "founding" ? "5 4" : "";
    function el(tag, attrs, text) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; }
    G.edges.forEach(e => {
      const a = byId[e.a], b = byId[e.b]; if (!a || !b) return;
      svg.appendChild(el("line", {x1:a.x, y1:a.y, x2:b.x, y2:b.y, stroke:kindColor(e.kind), "stroke-width":2, "stroke-dasharray":kindDash(e.kind), opacity:.8}));
    });
    G.nodes.forEach(n => {
      const g = el("g", {class:"map-node", tabindex:"0", role:"button", "aria-label":n.label});
      const r = n.type === "Company" ? 30 : 24;
      g.appendChild(el("circle", {cx:n.x, cy:n.y, r, fill:"#221e19", stroke:"#e4572e", "stroke-width":2}));
      const label = el("text", {x:n.x, y:n.y + r + 16, fill:"#f2ede4", "font-size":"12.5", "text-anchor":"middle", "font-weight":"700"});
      // wrap long labels crudely into two lines
      const words = n.label.split(" "); let lines = [n.label];
      if (n.label.length > 18 && words.length > 1) { const mid = Math.ceil(words.length/2); lines = [words.slice(0,mid).join(" "), words.slice(mid).join(" ")]; }
      lines.forEach((ln, i) => { const ts = el("tspan", {x:n.x, dy: i===0?0:14}, ln); label.appendChild(ts); });
      g.appendChild(label);
      const show = () => {
        svg.querySelectorAll("circle").forEach(c => c.setAttribute("stroke", "#e4572e"));
        const edges = G.edges.filter(e => e.a === n.id || e.b === n.id);
        detail.innerHTML = `<p class="kicker">${esc(n.type)}</p><h2>${esc(n.label)}</h2><p>${esc(n.desc)}</p><h3>Documented connections (${edges.length})</h3>` +
          (edges.length ? "<ul>" + edges.map(e => `<li><span class="tag">${esc(e.kind)}</span> ${esc(e.label)}<br><a href="${esc(e.u)}" target="_blank" rel="noopener">Source →</a></li>`).join("") + "</ul>"
                          : `<p class="muted">No edges in the initial map. See profile pages below.</p>`);
        const circ = g.querySelector("circle"); if (circ) circ.setAttribute("stroke", "#e8a33d"), circ.setAttribute("stroke-width", 4);
      };
      g.addEventListener("click", show);
      g.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); show(); } });
      svg.appendChild(g);
    });
  }

  // --- Submission form ---
  const form = $("#submitForm");
  if (form) {
    const params = new URLSearchParams(location.search);
    if (params.get("kind")) $("#kindSel").value = params.get("kind");
    if (params.get("subject")) $("#subjectInput").value = params.get("subject");
    form.addEventListener("submit", async ev => {
      ev.preventDefault();
      const note = $("#formNote");
      const data = Object.fromEntries(new FormData(form).entries());
      if (!data.subject || data.subject.length < 3) { note.textContent = "Please add a subject (at least 3 characters)."; return; }
      if (!data.message || data.message.length < 10) { note.textContent = "Please add a message of at least 10 characters, with a source if you have one."; return; }
      note.textContent = "Sending…";
      try {
        const r = await fetch("/api/submissions", {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({...data, page: location.pathname})});
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.ok) { note.textContent = "Received — reference " + j.id + ". Thank you; a human editor reviews every submission."; form.reset(); }
        else note.textContent = "Could not send: " + (j.error || ("server error " + r.status)) + ". Please try again.";
      } catch { note.textContent = "Network error — please try again."; }
    });
  }

  // --- Admin inbox ---
  const adminLoad = $("#adminLoad");
  if (adminLoad) {
    adminLoad.addEventListener("click", async () => {
      const token = $("#adminToken").value.trim();
      const note = $("#adminNote"), list = $("#adminList");
      note.textContent = "Loading…"; list.innerHTML = "";
      try {
        const r = await fetch("/api/admin/submissions", {headers:{Authorization:"Bearer " + token}});
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { note.textContent = "Not authorised or admin not configured (" + r.status + ": " + (j.error||"") + ")."; return; }
        note.textContent = j.count + " submission(s).";
        list.innerHTML = j.items.length ? j.items.map(s => `<div class="admin-item"><b>${esc(s.kind)}</b> · ${esc(s.createdAt||s.created_at||"")} · ${esc(s.status||"")}<br><b>${esc(s.subject)}</b><p>${esc(s.message)}</p><p class="muted">${esc(s.name||"")} ${esc(s.email||"")} ${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)}</a>` : ""} ${esc(s.page||"")}</p></div>`).join("") : `<p class="muted">No submissions yet.</p>`;
      } catch { note.textContent = "Network error."; }
    });
  }
})();
