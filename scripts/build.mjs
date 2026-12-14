// Generates public/ static pages from src/data.js (single source of truth).
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ENTITIES, CASES, INDUSTRIES, LOBBYING, GRAPH, POPULATION_STATEMENTS, LIBRARY_INDEX, UPDATED } from "../src/data.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUB = join(ROOT, "public");
const BASE = "https://killthepeople.org";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = m => "$" + m.toLocaleString("en-US") + "M";

function page({title, desc, path, body, nogindex=false}) {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#100e0c">
<title>${esc(title)} — KillThePeople.org</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${BASE}${path}">
${nogindex ? '<meta name="robots" content="noindex">' : ""}
<meta property="og:title" content="${esc(title)} — KillThePeople.org">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:url" content="${BASE}${path}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/styles.css">
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"WebSite","name":"KillThePeople.org","url":BASE+"/","description":"Investigative research into who profits from preventable harm: corporate accountability, lobbying records, environmental exposure, case files and population policy."})}</script>
</head><body>
<a class="skip" href="#main">Skip to main content</a>
<header class="site-header">
  <a class="brand" href="/">KILL<span>THE</span>PEOPLE<span class="dot">.</span><small>ORG</small></a>
  <form class="hdr-search" action="/library/" method="get" role="search"><label class="sr" for="hq">Search the research library</label><input id="hq" name="q" type="search" placeholder="Search companies, chemicals, cases…"><button type="submit">Search</button></form>
  <nav aria-label="Main navigation">
    <a href="/">Home</a><a href="/follow-the-money/">Follow the Money</a><a href="/industries/">Industries</a><a href="/accountability/">Corporate Accountability</a><a href="/lobbying/">Political Influence</a><a href="/population/">Population &amp; Power</a><a href="/case-files/">Case Files</a><a href="/environment/">Environmental Harm</a><a href="/library/">Research Library</a><a href="/about/">About &amp; Methodology</a>
  </nav>
</header>
<main id="main">
${body}
</main>
<footer>
  <div><strong>KILLTHEPEOPLE.ORG</strong> — Investigative public-interest research. Follow the evidence; check the sources; reach your own conclusions.</div>
  <div class="foot-links"><a href="/about/">Methodology &amp; corrections policy</a><a href="/submit/">Submit a correction or source</a><a href="/admin/">Editorial inbox (admin)</a></div>
  <div class="muted">Allegations are labelled as allegations. Donations do not prove decisions. Not legal, medical or financial advice. Last verified ${UPDATED}.</div>
</footer>
<script src="/app.js" defer></script>
</body></html>`;
}
function write(rel, html) { const p = join(PUB, rel); mkdirSync(dirname(p), {recursive:true}); writeFileSync(p, html); }
const srcList = (srcs) => `<ul class="sources">${(srcs||[]).map(s=>`<li><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a></li>`).join("")}</ul>`;
const entBySlug = Object.fromEntries(ENTITIES.map(e=>[e.slug,e]));
const caseBySlug = Object.fromEntries(CASES.map(c=>[c.slug,c]));
const indBySlug = Object.fromEntries(INDUSTRIES.map(i=>[i.slug,i]));
const relEntities = slugs => (slugs||[]).filter(s=>entBySlug[s]).map(s=>`<a class="chip" href="/entities/${s}/">${esc(entBySlug[s].name)}</a>`).join(" ");
const relCases = slugs => (slugs||[]).filter(s=>caseBySlug[s]).map(s=>`<a class="chip" href="/case-files/${s}/">${esc(caseBySlug[s].title)}</a>`).join(" ");

// ---------- HOME ----------
const maxLobby = Math.max(...LOBBYING.topIndustries.map(x=>x.amount));
const lobbyBars = LOBBYING.topIndustries.slice(0,6).map(x=>`<div class="bar-row"><span>${esc(x.name)}</span><div class="bar-track"><div class="bar-fill" style="width:${(x.amount/maxLobby*100).toFixed(1)}%"></div></div><b>$${x.amount}M</b></div>`).join("");
const homeBody = `
<section class="hero">
  <p class="eyebrow">INVESTIGATIVE RESEARCH · CORPORATE ACCOUNTABILITY · POPULATION POLICY</p>
  <h1>Who profits from things<br>that <span class="accent">harm people</span>?</h1>
  <p class="lead">How they profit, who enables it, why it continues — and what ordinary people can do about it. Every claim here carries a traceable source: court records, regulator findings, peer-reviewed research, or filed lobbying disclosures. Allegations are labelled. Speculation is labelled. When evidence contradicts a good story, we print the contradiction.</p>
  <form class="big-search" action="/library/" method="get" role="search"><label class="sr" for="homeq">Search</label><input id="homeq" name="q" type="search" placeholder="Try: PFAS · Purdue · lobbying · lead · Ehrlich"><button type="submit">Search the library</button></form>
  <div class="stat-strip">
    <div><b>${CASES.length}</b><span>Case files</span></div><div><b>${ENTITIES.length}</b><span>Entity profiles</span></div><div><b>${INDUSTRIES.length}</b><span>Industry desks</span></div><div><b>$4.4bn</b><span>U.S. federal lobbying, 2024</span></div><div><b>${GRAPH.edges.length}</b><span>Sourced money-map links</span></div>
  </div>
</section>
<section class="section"><h2>Major investigations</h2><div class="card-grid">
${CASES.slice(0,6).map(c=>`<a class="card" href="/case-files/${c.slug}/"><p class="kicker">${esc(indBySlug[c.industry]?.name||c.industry)}</p><h3>${esc(c.title)}</h3><p>${esc(c.lede)}</p></a>`).join("")}
</div><p><a class="more" href="/case-files/">All ${CASES.length} case files →</a></p></section>
<section class="section two-col"><div>
  <h2>Lobbying, in filed numbers</h2>
  <p class="muted">Top federal lobbying industries, 2024 — Senate/House disclosure aggregates via OpenSecrets. Pharma/health products led at $386.4M; oil &amp; gas spent $154.5M. Spending is documented; causation of any single decision is not assumed.</p>
  ${lobbyBars}
  <p><a class="more" href="/lobbying/">Open the Political Influence database →</a></p></div>
<div>
  <h2>Population &amp; Power</h2>
  <p class="muted">Statement-by-statement verification: what Gates actually said in 2010, what Prince Philip documentedly said in 1988, where Ehrlich's predictions failed — and where population policy became coercion in the U.S., India and China. Viral quotes checked against primary records.</p>
  <p><a class="btn" href="/population/">Read the investigation</a></p>
  <h2 style="margin-top:28px">Follow the Money</h2>
  <p class="muted">An interactive map linking companies, trade associations, lobbying, settlements and public consequences — every edge sourced, financial vs regulatory links labelled differently.</p>
  <p><a class="btn" href="/follow-the-money/">Explore the map</a></p>
</div></section>
<section class="section"><h2>Recently verified profiles</h2><div class="card-grid">
${ENTITIES.slice(0,6).map(e=>`<a class="card" href="/entities/${e.slug}/"><p class="kicker">${esc(e.type)} · ${esc(e.evidence)}</p><h3>${esc(e.name)}</h3><p>${esc(e.description.slice(0,160))}…</p></a>`).join("")}
</div></section>
<section class="section notice"><h2>How to read this site</h2><p><b>Established fact</b> and <b>court records</b> are our top grades. <b>Documented lobbying</b> means a filed disclosure exists — it does not prove a vote was bought. <b>Expert interpretation</b> and <b>investigative journalism</b> are labelled as such. Motives are never attributed beyond documents. Full standards: <a href="/about/">About &amp; Methodology</a>.</p></section>`;
write("index.html", page({title:"Who Profits From Things That Harm People?", desc:"Investigative research on corporate accountability, lobbying, environmental exposure, case files and population policy — every claim sourced.", path:"/", body:homeBody}));

// ---------- INDUSTRIES ----------
const indBody = `<p class="eyebrow">INDUSTRY DESKS</p><h1>Industries</h1><p class="lede">Nine desks. Each one separates settled evidence from contested claims, names the companies, and links to the case files and profiles that document the money.</p><div class="card-grid">${INDUSTRIES.map(i=>`<a class="card" href="/industries/${i.slug}/"><h3>${esc(i.name)}</h3><p>${esc(i.short)}</p><p class="muted">${(i.caseSlugs||[]).length} case file(s) · ${(i.entitySlugs||[]).length} profiles</p></a>`).join("")}</div>`;
write("industries/index.html", page({title:"Industries", desc:"Nine investigative industry desks covering food, water, air, addiction, pharma, fossil fuels, chemicals, weapons and housing.", path:"/industries/", body:indBody}));
for (const i of INDUSTRIES) {
  const body = `<p class="eyebrow">INDUSTRY DESK</p><h1>${esc(i.name)}</h1><p class="lede">${esc(i.short)}</p><p>${esc(i.body)}</p>
  <h2>Questions this desk is answering</h2><ul>${i.questions.map(q=>`<li>${esc(q)}</li>`).join("")}</ul>
  <h2>Case files</h2><div class="chip-row">${relCases(i.caseSlugs) || '<span class="muted">In research — see library for profiles.</span>'}</div>
  <h2>Profiles</h2><div class="chip-row">${relEntities(i.entitySlugs)}</div>
  <p><a href="/industries/">← All industry desks</a></p>`;
  write(`industries/${i.slug}/index.html`, page({title:i.name, desc:i.short, path:`/industries/${i.slug}/`, body}));
}

// ---------- CASE FILES ----------
const caseIndex = `<p class="eyebrow">CASE FILES</p><h1>Case Files</h1><p class="lede">Chronological investigations built from court records, regulator findings, internal documents and peer-reviewed research. Timelines show what was known, when — and what it cost to learn late.</p><div class="card-grid">${CASES.map(c=>`<a class="card" href="/case-files/${c.slug}/"><p class="kicker">${esc(indBySlug[c.industry]?.name||"")}</p><h3>${esc(c.title)}</h3><p>${esc(c.lede)}</p></a>`).join("")}</div>`;
write("case-files/index.html", page({title:"Case Files", desc:"Documented investigations: tobacco, opioids, leaded petrol, PFAS, Flint, asbestos, Exxon climate research, sugar, population coercion and the attention economy.", path:"/case-files/", body:caseIndex}));
for (const c of CASES) {
  const body = `<p class="eyebrow">CASE FILE · ${esc(indBySlug[c.industry]?.name||"")}</p><h1>${esc(c.title)}</h1><p class="lede">${esc(c.lede)}</p>
  ${c.sections.map(s=>`<h2>${esc(s.h)}</h2>${s.b.map(p=>`<p>${esc(p)}</p>`).join("")}`).join("")}
  <h2>Timeline</h2><ol class="timeline">${c.timeline.map(t=>`<li><b>${esc(t.d)}</b> — <strong>${esc(t.t)}</strong><br><span class="muted">${esc(t.x)}</span></li>`).join("")}</ol>
  ${(c.figures||[]).length?`<h2>Key figures (with sources)</h2><div class="fig-grid">${c.figures.map(f=>`<div class="fact"><b>${esc(f.value)}</b><span>${esc(f.label)}. ${esc(f.note)}</span>${f.u?`<a href="${esc(f.u)}" target="_blank" rel="noopener">Source →</a>`:""}</div>`).join("")}</div>`:""}
  ${(c.entities||[]).length?`<h2>Related profiles</h2><div class="chip-row">${relEntities(c.entities)}</div>`:""}
  <h2>Sources</h2>${srcList(c.sources)}
  <p class="muted">Last verified ${UPDATED}. Spot an error? <a href="/submit/?kind=correction&subject=${encodeURIComponent("Correction: "+c.title)}">Submit a correction</a>.</p>
  <p><a href="/case-files/">← All case files</a></p>`;
  write(`case-files/${c.slug}/index.html`, page({title:c.title, desc:c.lede, path:`/case-files/${c.slug}/`, body}));
}

// ---------- ENTITIES ----------
const entIndexCards = ENTITIES.map(e=>`<a class="card ent-card" data-search="${esc((e.name+" "+e.type+" "+e.category+" "+e.description).toLowerCase())}" href="/entities/${e.slug}/"><p class="kicker">${esc(e.type)} · ${esc(e.evidence)}</p><h3>${esc(e.name)}</h3><p>${esc(e.description)}</p></a>`).join("");
const entBody = `<p class="eyebrow">CORPORATE &amp; INSTITUTIONAL PROFILES</p><h1>Entities</h1><p class="lede">Companies, trade associations, agencies, people, substances and policies — each with an evidence grade, dated sources and related investigations. Filter the grid below or use the <a href="/library/">Research Library</a>.</p>
<div class="filters"><label>Type <select id="entType"><option value="">All types</option>${[...new Set(ENTITIES.map(e=>e.type))].map(t=>`<option>${esc(t)}</option>`).join("")}</select></label>
<label>Industry <select id="entCat"><option value="">All industries</option>${INDUSTRIES.map(i=>`<option value="${i.slug}">${esc(i.name)}</option>`).join("")}</select></label>
<input id="entQ" type="search" placeholder="Filter profiles…" aria-label="Filter profiles"></div>
<div class="card-grid" id="entGrid">${entIndexCards}</div><p class="muted" id="entCount"></p>`;
write("entities/index.html", page({title:"Entity Profiles", desc:"Searchable profiles of companies, associations, people, substances and policies with evidence grades and sources.", path:"/entities/", body:entBody}));
for (const e of ENTITIES) {
  const relatedCases = CASES.filter(c=>(c.entities||[]).includes(e.slug));
  const body = `<p class="eyebrow">${esc(e.type)} · ${esc(e.evidence.toUpperCase())}</p><h1>${esc(e.name)}</h1><p class="lede">${esc(e.description)}</p>
  ${e.detail?`<p>${esc(e.detail)}</p>`:""}
  ${e.financialNote?`<div class="notice-box"><b>Money — read carefully:</b> ${esc(e.financialNote)}</div>`:""}
  <div class="meta-grid"><div><span>Industry desk</span><b><a href="/industries/${e.category}/">${esc(indBySlug[e.category]?.name||e.category)}</a></b></div><div><span>Evidence grade</span><b>${esc(e.evidence)}</b></div><div><span>Last verified</span><b>${esc(e.verified||UPDATED)}</b></div></div>
  ${relatedCases.length?`<h2>Case files</h2><div class="chip-row">${relatedCases.map(c=>`<a class="chip" href="/case-files/${c.slug}/">${esc(c.title)}</a>`).join(" ")}</div>`:""}
  ${(e.related||[]).length?`<h2>Related records</h2><div class="chip-row">${relEntities(e.related.filter(s=>entBySlug[s]))}${relCases(e.related.filter(s=>caseBySlug[s]))}</div>`:""}
  <h2>Sources</h2>${srcList(e.sources)}
  <p><a href="/entities/">← All profiles</a> · <a href="/library/?q=${encodeURIComponent(e.name)}">Search library for “${esc(e.name)}”</a></p>`;
  write(`entities/${e.slug}/index.html`, page({title:e.name, desc:e.description, path:`/entities/${e.slug}/`, body}));
}

// ---------- ACCOUNTABILITY / ENVIRONMENT ----------
const companies = ENTITIES.filter(e=>e.type==="Company"||e.type==="Trade association");
write("accountability/index.html", page({title:"Corporate Accountability", desc:"Company and trade-association profiles with court records, settlements, lobbying filings and evidence grades.", path:"/accountability/",
 body:`<p class="eyebrow">CORPORATE ACCOUNTABILITY</p><h1>Corporate Accountability</h1><p class="lede">Who did what, what they admitted, what they paid, and what remains alleged. Company and association profiles graded by evidence — court records and regulator findings first, allegations labelled.</p><div class="card-grid">${companies.map(e=>`<a class="card" href="/entities/${e.slug}/"><p class="kicker">${esc(e.type)} · ${esc(e.evidence)}</p><h3>${esc(e.name)}</h3><p>${esc(e.description.slice(0,220))}…</p></a>`).join("")}</div>`}));
const envInds = ["water-beverages","air-environment","chemicals-plastics","fossil-fuels-climate"];
const envCases = CASES.filter(c=>envInds.includes(c.industry));
write("environment/index.html", page({title:"Environmental Harm", desc:"PFAS, lead, air pollution, fossil fuels and asbestos: exposure evidence, externalised costs and clean-up bills.", path:"/environment/",
 body:`<p class="eyebrow">ENVIRONMENTAL HARM</p><h1>Environmental Harm</h1><p class="lede">Revenue is booked by the producer; the health and clean-up costs are invoiced to neighbours, water bills and taxpayers. These desks document the transfer, compound by compound and site by site.</p>
 <h2>Desks</h2><div class="card-grid">${INDUSTRIES.filter(i=>envInds.includes(i.slug)).map(i=>`<a class="card" href="/industries/${i.slug}/"><h3>${esc(i.name)}</h3><p>${esc(i.short)}</p></a>`).join("")}</div>
 <h2>Case files</h2><div class="card-grid">${envCases.map(c=>`<a class="card" href="/case-files/${c.slug}/"><h3>${esc(c.title)}</h3><p>${esc(c.lede)}</p></a>`).join("")}</div>`}));

// ---------- LOBBYING ----------
const lobbyMax = Math.max(...LOBBYING.topIndustries.map(x=>x.amount));
write("lobbying/index.html", page({title:"Political Influence & Lobbying Database", desc:"Filed U.S. federal lobbying totals for 2024 from OpenSecrets/LD-2: top industries and clients, with methodological warnings.", path:"/lobbying/",
 body:`<p class="eyebrow">POLITICAL INFLUENCE DATABASE</p><h1>Lobbying &amp; Political Influence</h1>
 <p class="lede">In 2024, reported U.S. federal lobbying reached a record $4.4 billion (OpenSecrets analysis of LD-2 filings). Pharmaceuticals/health products has been the top industry since 1999. The biggest regulated industries spend the most — and this page shows you the filed numbers, their limits, and how to check them yourself.</p>
 <div class="stat-strip"><div><b>$4.4bn</b><span>Federal lobbying, 2024</span></div><div><b>$386.4M</b><span>Pharma/health products</span></div><div><b>$31.7M</b><span>PhRMA (top client)</span></div><div><b>$27.6M</b><span>AFPM (refiners)</span></div></div>
 <h2>Top lobbying industries, 2024 (reported $M)</h2>
 ${LOBBYING.topIndustries.map(x=>`<div class="bar-row"><span>${esc(x.name)}</span><div class="bar-track"><div class="bar-fill" style="width:${(x.amount/lobbyMax*100).toFixed(1)}%"></div></div><b>$${x.amount}M</b></div>`).join("")}
 <h2>Largest individual clients (selected, 2024)</h2>
 <div class="table-wrap"><table><thead><tr><th>Client</th><th>Reported federal lobbying</th><th>Note</th></tr></thead><tbody>
 ${LOBBYING.topClients.map(c=>`<tr><td>${esc(c.name)}</td><td>$${c.amount}M</td><td>${esc(c.note||"")}</td></tr>`).join("")}
 </tbody></table></div>
 <h2>How to read this — and how not to</h2>
 <ul>${LOBBYING.warnings.map(w=>`<li>${esc(w)}</li>`).join("")}<li>Connection chains on our <a href="/follow-the-money/">money map</a> label lobbying, membership, settlement and regulatory links separately.</li></ul>
 <p class="muted">Source note: ${esc(LOBBYING.sourceNote)}</p>
 <h2>Sources</h2>${srcList(LOBBYING.sources)}
 <div class="notice-box"><b>Extend this database:</b> we update from OpenSecrets yearly exports and LD-2 filings. Primary portals: <a href="https://www.opensecrets.org/federal-lobbying" target="_blank" rel="noopener">OpenSecrets federal lobbying</a> · <a href="https://www.fec.gov/data/" target="_blank" rel="noopener">FEC bulk data</a> · <a href="https://lda.senate.gov/" target="_blank" rel="noopener">Senate LDA filings</a>. See <a href="/about/#ingestion">research ingestion workflow</a>.</div>`}));

// ---------- FOLLOW THE MONEY ----------
const graphJson = JSON.stringify(GRAPH).replace(/</g,"\\u003c");
write("follow-the-money/index.html", page({title:"Follow the Money — Connection Map", desc:"Interactive sourced map linking companies, trade associations, lobbying, settlements and public consequences.", path:"/follow-the-money/",
 body:`<p class="eyebrow">INTERACTIVE · EVERY LINK SOURCED</p><h1>Follow the Money</h1>
 <p class="lede">Click a node to inspect its documented connections. <b>Solid red</b> = direct financial / settlement link. <b>Amber</b> = filed lobbying. <b>Grey</b> = membership, founding or regulatory record. No edge on this map exists without a source URL — open the panel and check.</p>
 <div class="map-wrap"><svg id="moneyMap" viewBox="0 0 960 660" role="img" aria-label="Connection map of companies, associations, lobbying and settlements"></svg></div>
 <div class="map-layout"><aside id="mapDetail" class="map-detail" aria-live="polite"><h2>Select a node</h2><p class="muted">Try “Exxon Mobil”, then follow its edges to the API and the Global Climate Coalition. Or start at “Purdue Pharma”.</p></aside>
 <div><h2>Edge index (text alternative)</h2><ul class="edge-list">${GRAPH.edges.map(e=>{const a=GRAPH.nodes.find(n=>n.id===e.a),b=GRAPH.nodes.find(n=>n.id===e.b);return `<li><b>${esc(a?.label||e.a)} → ${esc(b?.label||e.b)}</b> <span class="tag">${esc(e.kind)}</span> ${esc(e.label)} — <a href="${esc(e.u)}" target="_blank" rel="noopener">source</a></li>`}).join("")}</ul></div></div>
 <script type="application/json" id="graphData">${graphJson}</script>`}));

// ---------- POPULATION ----------
write("population/index.html", page({title:"Population & Power", desc:"Verified investigation of population-reduction rhetoric, voluntary stabilisation, coercive control histories and pronatalist counter-claims.", path:"/population/",
 body:`<p class="eyebrow">POPULATION &amp; POWER · STATEMENT VERIFICATION</p><h1>Population, Power &amp; the Evidence</h1>
 <p class="lede">Elites have argued about human numbers for two centuries — sometimes to expand voluntary family planning, sometimes to justify coercion, lately to warn of collapse. This section applies one rule to everyone: <b>quote accurately, date precisely, separate voluntary stabilisation from harming existing people, and check viral quotes against primary records.</b></p>
 <div class="notice-box"><b>The rights line (Cairo, 1994):</b> 179 governments rejected demographic targets imposed on individuals and centred voluntary reproductive rights. Below, that line is the yardstick — for reductionists, governments and pronatalists alike.</div>
 <h2>Statement-by-statement verification</h2>
 ${POPULATION_STATEMENTS.map(s=>`<article class="statement"><div class="stmt-head"><h3>${esc(s.person)}</h3><span class="verdict">${esc(s.verdict)}</span></div><p class="stmt-date">${esc(s.date)}</p><blockquote>“${esc(s.quote)}”</blockquote><p><b>Context:</b> ${esc(s.context)}</p><p class="muted"><b>Distinction:</b> ${esc(s.distinction)}</p></article>`).join("")}
 <h2>When policy became coercion</h2>
 <p>Three documented systems are profiled in the <a href="/case-files/population-coercion-history/">coercion case file</a>: U.S. eugenics sterilisation laws (Buck v. Bell, 1927; tens of thousands sterilised), India’s Emergency campaign (1975–77; over eight million sterilisations in the peak year, abuses documented by the Shah Commission), and China’s one-child policy (1979–2015; permits, fines and documented coercive enforcement). Each invoked population or ‘quality’ justifications; each overrode the people it counted.</p>
 <h2>Stated reasons, examined</h2>
 <ul>
 <li><b>Climate &amp; resources:</b> emissions = population × consumption per person × energy intensity × carbon intensity. High-income consumption dominates per-capita impact — a point Ehrlich himself later emphasised. Population size alone is a weak predictor of emissions.</li>
 <li><b>Food &amp; land:</b> Green Revolution yields falsified 1960s famine timelines; distribution and poverty, not absolute scarcity, drive most hunger today (FAO assessments).</li>
 <li><b>Voluntary fertility decline:</b> female education, child survival and contraception access are consistently associated with smaller families worldwide — demographic transition research, not coercion.</li>
 <li><b>Pronatalist counter-claims:</b> fertility is below replacement in a majority of countries (UN WPP 2024) and global TFR is ~2.2–2.3 — yet UN medium projections still show population peaking later this century due to momentum. Both facts belong in the record.</li>
 </ul>
 <h2>Research leads still open</h2>
 <p class="muted">Frequently attributed quotes (certain Ted Turner and David Rockefeller remarks circulating online) were <b>not</b> carried as verified statements in this initial release because a primary source could not be confirmed during the opening pass. They are logged for follow-up research with the same standard applied to Gates and Prince Philip: no primary source, no headline. Corrections with primary sources are welcomed via <a href="/submit/">the submission form</a>.</p>
 <p><a href="/entities/population-and-power/">Programme profile</a> · <a href="/case-files/population-coercion-history/">Coercion case file</a></p>`}));

// ---------- LIBRARY ----------
write("library/index.html", page({title:"Research Library", desc:"Search companies, people, chemicals, policies, industries and case files with evidence-grade filters.", path:"/library/",
 body:`<p class="eyebrow">SEARCHABLE DATABASE</p><h1>Research Library</h1><p class="lede">Every profile, case file and industry desk in one index. Search by name or topic; filter by record type, industry desk or evidence grade. Results link to full sourced pages.</p>
 <div class="filters"><input id="libQ" type="search" placeholder="Search: PFAS, Purdue, lead, Ehrlich, lobbying…" aria-label="Search library">
 <select id="libKind" aria-label="Record type"><option value="">All record types</option><option>Entity</option><option>Case File</option><option>Industry</option></select>
 <select id="libCat" aria-label="Industry desk"><option value="">All desks</option>${INDUSTRIES.map(i=>`<option value="${i.slug}">${esc(i.name)}</option>`).join("")}</select></div>
 <p class="muted" id="libCount" aria-live="polite"></p><div id="libResults" class="result-list"></div>
 <noscript><p>Enable JavaScript for live search, or browse <a href="/entities/">profiles</a> and <a href="/case-files/">case files</a>.</p></noscript>`}));

// ---------- ABOUT / METHODOLOGY ----------
write("about/index.html", page({title:"About & Methodology", desc:"How KillThePeople.org collects evidence, grades it, corrects errors and protects submitters.", path:"/about/",
 body:`<p class="eyebrow">ABOUT &amp; METHODOLOGY</p><h1>How this newsroom works</h1>
 <p class="lede">Credibility before sensationalism. Every substantial factual claim carries a traceable source. If evidence contradicts an attractive narrative, we print the contradiction.</p>
 <h2>Evidence grades</h2><div class="table-wrap"><table><thead><tr><th>Grade</th><th>Meaning</th><th>Example on this site</th></tr></thead><tbody>
 <tr><td><b>Established fact</b></td><td>Settled by primary records or convergent official/scientific consensus</td><td>Lead neurotoxicity; asbestos causation</td></tr>
 <tr><td><b>Court record</b></td><td>Pleas, verdicts, settlements — with admissions vs no-admission distinguished</td><td>Purdue 2020 pleas; MSA 1998</td></tr>
 <tr><td><b>Government finding</b></td><td>Regulator / inspector-general / legislative findings</td><td>EPA OIG on Flint; EPA lead history</td></tr>
 <tr><td><b>Peer-reviewed research</b></td><td>Published studies with stated methods and limitations</td><td>Kearns et al. JAMA 2016; Supran &amp; Oreskes 2017</td></tr>
 <tr><td><b>Documented lobbying</b></td><td>A filed disclosure exists. Proves spending/position — not that a decision was bought</td><td>OpenSecrets/LD-2 totals, 2024</td></tr>
 <tr><td><b>Investigative journalism</b></td><td>Document-based reporting by named outlets</td><td>InsideClimate News Exxon archive</td></tr>
 <tr><td><b>Expert interpretation / Disputed</b></td><td>Reasonable inference or contested claim — labelled</td><td>Attention-economy population harm</td></tr></tbody></table></div>
 <h2>Editorial rules</h2><ul>
 <li>We never present speculation as fact, and never attribute a motive to kill or harm merely because a business or policy has harmful consequences. We document incentives, decisions, foreseeable consequences and beneficiaries.</li>
 <li>Individuals are covered from their actual statements, dated, with full context — see <a href="/population/">Population &amp; Power</a> verification.</li>
 <li>Industry revenue is never confused with profit. Settlement totals are reported gross, with structure and credits noted.</li>
 <li>Deaths are never attributed wholesale to one company. Causal claims follow the source's own scope (e.g., C8 Science Panel 'probable links' for PFOA).</li>
 <li>We include counter-evidence and beneficial records (e.g., trial-proven vaccines, EPA's lead phase-down) where relevant.</li></ul>
 <h2 id="ingestion">Research ingestion workflow</h2>
 <ol><li><b>Discover</b> from primary portals: SEC EDGAR, FEC bulk data, OpenSecrets, Senate/House LDA filings, Federal Register, GAO/CRS reports, EPA/CDC/NIH/WHO datasets, PubMed, court records.</li>
 <li><b>Extract</b> metadata: title, publisher, date, URL, document type.</li>
 <li><b>Identify entities</b> and suggest connections — labelled direct financial, lobbying, membership/affiliation, regulatory, or inferred.</li>
 <li><b>Human review flag:</b> any claim that cannot be traced to a primary or peer-reviewed source is held from publication. Automated systems assist discovery only; they do not publish allegations.</li>
 <li><b>Track change:</b> records carry a last-verified date; superseded figures are annotated, not silently replaced.</li></ol>
 <p class="muted">We comply with source sites' terms; we use published datasets and permitted documents, and we link rather than republish restricted material.</p>
 <h2>Corrections &amp; privacy</h2>
 <p>Found an error? Use the <a href="/submit/?kind=correction">correction form</a> — substantive corrections are applied with a dated note. Submitters may remain anonymous; we request no unnecessary personal information, publish no private addresses or contact details, and never publish unsupported accusations. Analytics on this site are privacy-respecting (no third-party trackers in the public build).</p>
 <h2>Contact</h2><p>General, source and correction submissions: <a href="/submit/">submit page</a> (stored server-side, reviewed in the editorial inbox). For sensitive tips, use the form's “tip” kind and include only what is necessary.</p>`}));

// ---------- SUBMIT ----------
write("submit/index.html", page({title:"Submit a Correction, Source or Tip", desc:"Privacy-respecting submission form for corrections, sources and tips. Stored server-side for editorial review.", path:"/submit/",
 body:`<p class="eyebrow">READER SUBMISSIONS</p><h1>Submit a correction, source or tip</h1>
 <p class="lede">Corrections with primary sources get priority. You may submit anonymously — contact details are optional and never published. Do not include private addresses or anyone's non-public contact information.</p>
 <form id="submitForm" class="form" novalidate>
  <label>Submission type <select name="kind" id="kindSel"><option value="correction">Correction</option><option value="source">Source / document</option><option value="tip">Investigative tip</option><option value="contact">General contact</option></select></label>
  <label>Subject * <input name="subject" id="subjectInput" required minlength="3" maxlength="200" placeholder="e.g. Correction: PFAS settlement figure"></label>
  <label>Your name (optional) <input name="name" maxlength="120" autocomplete="name"></label>
  <label>Email (optional — only for a reply) <input name="email" type="email" maxlength="254" autocomplete="email"></label>
  <label>Source URL (if any) <input name="url" type="url" placeholder="https://…"></label>
  <label>Message * <textarea name="message" required minlength="10" maxlength="5000" rows="8" placeholder="What is wrong or missing, and what primary source supports the change? Please be specific and date claims."></textarea></label>
  <input name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" placeholder="">
  <button class="big-btn" type="submit">Send securely</button>
  <p class="form-note" id="formNote" role="status" aria-live="polite">Stored server-side for editorial review. No account needed.</p>
 </form>`}));

// ---------- ADMIN ----------
write("admin/index.html", page({title:"Editorial Inbox", desc:"Authenticated editorial inbox for reader submissions.", path:"/admin/", nogindex:true,
 body:`<h1>Editorial inbox</h1><p class="muted">Submissions are listed only with the server-side admin token. The token is entered locally and sent as a Bearer header; it is never stored by the site code beyond this browser tab's memory/session.</p>
 <label>Admin token <input id="adminToken" type="password" autocomplete="off"></label> <button id="adminLoad" class="btn" type="button">Load submissions</button>
 <p id="adminNote" role="status" aria-live="polite"></p><div id="adminList"></div>`}));

// ---------- 404 + aux ----------
write("404.html", page({title:"Not Found", desc:"Page not found.", path:"/404.html", nogindex:true, body:`<h1>404 — record not found</h1><p>That page does not exist in the archive. Try the <a href="/library/">Research Library</a>.</p>`}));
writeFileSync(join(PUB,"data-index.json"), JSON.stringify(LIBRARY_INDEX(), null, 1));
writeFileSync(join(PUB,"robots.txt"), "User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nSitemap: https://killthepeople.org/sitemap.xml\n");
const urls = ["/","/industries/","/case-files/","/entities/","/accountability/","/environment/","/lobbying/","/follow-the-money/","/population/","/library/","/about/","/submit/",
 ...INDUSTRIES.map(i=>`/industries/${i.slug}/`), ...CASES.map(c=>`/case-files/${c.slug}/`), ...ENTITIES.map(e=>`/entities/${e.slug}/`)];
writeFileSync(join(PUB,"sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u=>`<url><loc>${BASE}${u}</loc><lastmod>${UPDATED}</lastmod></url>`).join("")}</urlset>`);

console.log(`Built: ${CASES.length} cases, ${ENTITIES.length} entities, ${INDUSTRIES.length} industries`);
