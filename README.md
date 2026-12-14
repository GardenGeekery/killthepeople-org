# KillThePeople.org

Investigative public-interest research: **who profits from things that harm people, how,
who enables it, why it continues, and what ordinary people can do about it.**

Serious, sourced, and labelled — court records, regulator findings, peer-reviewed
research, investigative journalism, and filed lobbying disclosures are graded
separately. Allegations are labelled as allegations. Motives are never inferred
beyond documents.

## Live

- **https://killthepeople.org** (Worker `killthepeople-org`, version deployed 2026-12-13)
- Preview: https://killthepeople-org.rileyh2024.workers.dev
- `www.killthepeople.org` 301-redirects to the apex.

The satirical game at `repos/killthepeople` (GardenGeekery/killthepeople, the
`.com`) is a **separate project** and was not modified by this build.

## Architecture (all free-tier, $0 recurring)

| Layer | Choice |
|---|---|
| Hosting | Cloudflare Worker with Static Assets (`wrangler.toml`) |
| Pages | Generated static HTML from `src/data.js` (`scripts/build.mjs`) |
| API | Same Worker: `/api/search`, `/api/entities`, `/api/cases`, `/api/lobbying`, `/api/graph`, `/api/stats`, `/api/health` |
| Submissions | KV namespace `killthepeople-org` (`SUBMISSIONS` binding); honeypot + validation; token-gated `/api/admin/submissions` (`ADMIN_TOKEN` secret) |
| D1 | Schema + seed generator ready (`schema.sql`, `scripts/seed.mjs`). **Blocked at build time:** the account already has 10/10 D1 databases (free-plan limit). The Worker uses D1 opportunistically if a `DB` binding is added; read data is served from the embedded sourced seed meanwhile. Free a slot (e.g. retire an unused database after verifying it is empty) or request a limit raise, then: `wrangler d1 create killthepeople-org`, apply `schema.sql` + `seed.sql`, uncomment the binding in `wrangler.toml`. |

## Content (initial release, verified 2026-12-13)

- **10 case files** with timelines & sourced figures: Tobacco Playbook, Purdue/Opioids,
  Leaded Petrol, PFAS, Flint, Asbestos, Exxon Climate Research, Sugar Files,
  Population Coercion History, Attention Economy.
- **30 entity profiles** (companies, associations, people, substances, policies,
  agencies, products) with evidence grades and dates.
- **9 industry desks** (food, water, air, addiction, pharma, fossil fuels, chemicals,
  weapons, housing/poverty).
- **Political Influence database:** 2024 federal lobbying — $4.4bn total; top industries
  and clients from OpenSecrets/LD-2 aggregates, with explicit anti-causation warnings.
- **Follow the Money map:** 17 nodes / 12 sourced edges; direct-financial, lobbying,
  membership and regulatory links labelled separately. Text edge index included.
- **Population & Power:** statement-by-statement verification (Malthus, Ehrlich,
  Prince Philip, Gates — viral claim assessed false on the primary record — and
  Musk's pronatalist counter-position), plus coercion histories and the Cairo 1994
  rights line. Commonly attributed Turner/Rockefeller quotes are logged as
  **unverified — no primary source confirmed** rather than printed as fact.

Every financial figure carries its source, period and scope. Settlement totals are
reported gross with structure noted; revenue is never presented as profit.

## Develop

```bash
npm run build     # regenerate public/ from src/data.js
npm test          # build + node tests (API validation, auth, search, graph sourcing)
npm run dev       # wrangler dev
npm run deploy    # build + wrangler deploy (pinned wrangler@4.172.1)
node scripts/seed.mjs   # regenerate seed.sql for D1
```

Add content by editing `src/data.js` only: add an entity/case/industry entry with
sources, run `npm run build`, test, deploy. HTML, sitemap, search index, API and
seed all derive from that one file.

## Admin

Editorial inbox: `/admin/` — enter the `ADMIN_TOKEN` secret value (stored locally
in `.admin-token.local`, gitignored; rotate with `wrangler secret put ADMIN_TOKEN`).
Submissions arrive as corrections / sources / tips / contact, stored server-side.

## Editorial standards

See `/about/` on the live site (methodology, evidence grades, corrections policy,
ingestion workflow). Short version: primary sources first; label uncertainty;
print contradictions; no private data; no publication of serious allegations
without human editorial review.
