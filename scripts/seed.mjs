// Generates seed.sql from src/data.js for a future D1 database.
// Usage (once a D1 slot is free):
//   wrangler d1 create killthepeople-org
//   wrangler d1 execute killthepeople-org --file=schema.sql
//   wrangler d1 execute killthepeople-org --file=seed.sql
import { writeFileSync } from "node:fs";
import { ENTITIES, CASES, LOBBYING } from "../src/data.js";
const q = s => s == null ? "NULL" : "'" + String(s).replace(/'/g, "''") + "'";
let out = [];
for (const e of ENTITIES) out.push(`INSERT OR REPLACE INTO entities VALUES (${[q(e.slug),q(e.name),q(e.type),q(e.category),q(e.evidence),q(e.description),q(e.detail),q(e.financialNote),q(e.verified),q(JSON.stringify(e.sources||[])),q(JSON.stringify(e.related||[]))].join(",")});`);
for (const c of CASES) out.push(`INSERT OR REPLACE INTO case_files VALUES (${[q(c.slug),q(c.title),q(c.industry),q(c.lede),q(JSON.stringify(c.sections)),q(JSON.stringify(c.timeline)),q(JSON.stringify(c.figures||[])),q(JSON.stringify(c.entities||[])),q(JSON.stringify(c.sources||[]))].join(",")});`);
for (const t of LOBBYING.topIndustries) out.push(`INSERT INTO lobbying_records (year,name,kind,amount_usd,note,source_url) VALUES (${LOBBYING.year},${q(t.name)},'industry',${t.amount*1e6},NULL,${q(LOBBYING.sources[0].u)});`);
for (const t of LOBBYING.topClients) out.push(`INSERT INTO lobbying_records (year,name,kind,amount_usd,note,source_url) VALUES (${LOBBYING.year},${q(t.name)},'client',${t.amount*1e6},${q(t.note)},${q(LOBBYING.sources[1].u)});`);
writeFileSync(new URL("../seed.sql", import.meta.url), out.join("\n") + "\n");
console.log(`seed.sql: ${out.length} statements`);
