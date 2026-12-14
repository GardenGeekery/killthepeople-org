# Execution Report — KillThePeople.org initial release
**Date:** 2026-12-13 · **Status:** LIVE at https://killthepeople.org

## Infrastructure inspected (2026-12-13)
- Zone `killthepeople.org` exists (id 982c89fc…), Free plan, previously zone-only
  (0 DNS records, no Worker) — per `cloudflare-audit-2026-12-09-rev2.md`.
- Account: 10/10 D1 databases (free-plan limit reached — `d1_create` returned
  code 7406). KV namespaces before build: 0.
- Existing local project `repos/killthepeople` is a separate satirical **game**
  for the `.com` (GardenGeekery/killthepeople). Left untouched; its sourced
  case-file facts informed (and were re-verified for) two .org case files.
- Built independently as Worker `killthepeople-org` reusing the account's proven
  pattern (single Worker + static assets + API), wrangler pinned at 4.172.1.

## Created / deployed
- Worker `killthepeople-org` (version fe38b941… at first deploy), static assets
  (69 files), custom domains attached for apex + www (`workers_domains_update`),
  AAAA 100:: proxied records auto-created (same pattern as the account's other
  live sites). www → apex 301 verified.
- KV namespace `killthepeople-org` (0b612c6c…) bound as `SUBMISSIONS`.
- Secret `ADMIN_TOKEN` set (value stored ONLY in local gitignored
  `.admin-token.local`; rotate via `wrangler secret put ADMIN_TOKEN`).
- GitHub: repo created as GardenGeekery/killthepeople-org (see commit history).

## Features implemented (Definition of Done checklist)
- [x] Complete functioning website, polished responsive homepage (dark editorial, red accent)
- [x] 10 substantial investigative case files with timelines, key figures, sources
- [x] Searchable Research Library (`/library/`, `/api/search`, filters by kind/desk;
      header + homepage search; verified in browser: "PFAS" → 7 records)
- [x] 30 company/organisation/person/substance/policy profiles with evidence grades
- [x] Political Influence & Lobbying database (2024 OpenSecrets/LD-2: $4.4bn total,
      top-10 industries, top clients, methodological warnings)
- [x] Population & Power section (5 verified statements incl. Gates false-claim
      assessment; coercion case file for eugenics/India/China; Cairo rights line)
- [x] Interactive Follow-the-Money map (17 nodes, 12 sourced edges, click panels,
      text edge index as accessible alternative)
- [x] All 10 required nav sections + Corporate Accountability + Environmental Harm desks
- [x] Source citations throughout (every entity/case/edge/figure has URLs)
- [x] Methodology, evidence grades, corrections policy (`/about/`)
- [x] Submission mechanism (`/submit/` → KV; honeypot, validation; production smoke
      test stored then deleted; admin inbox token-gated, 401 unauthenticated verified)
- [x] Secure administration (`/admin/`, Bearer ADMIN_TOKEN, no-store on API admin)
- [x] Working navigation/search, mobile-responsive CSS
- [x] Automated tests: 7/7 passing (`npm test`); browser-tested (homepage, library
      search, map clicks; zero console errors); Lighthouse run captured
- [x] Security headers (`_headers` + API), input validation, www redirect

## Not done / blocked (honest list)
1. **D1 database not created** — account at 10-database free-plan limit.
   Workaround in place: KV for submissions + embedded sourced dataset serves all
   reads. Schema (`schema.sql`) and seed generator (`scripts/seed.mjs`, 59
   statements) are ready. To enable: free a slot (verify an existing DB is truly
   unused first — e.g. audit noted `siteserf-waitlist` had 0 rows in Dec 2026
   audit, but it was NOT deleted here without owner confirmation) or request a
   limit increase, then `wrangler d1 create killthepeople-org` + apply files +
   uncomment binding. The Worker already writes to D1 when bound.
2. **Local DNS quirk:** the home router resolver (192.168.1.1) intermittently
   fails to resolve the newly-created apex, and the in-app browser server hit
   ERR_NAME_NOT_RESOLVED for the apex while public resolvers (1.1.1.1, 8.8.8.8)
   resolve correctly and direct-IP curl returns 200s. This is a local negative
   cache propagation issue, not a deployment defect; it resolved intermittently
   during verification (one apex health check succeeded after flushdns).
3. **Turner / Rockefeller population quotes:** not printed as verified statements
   — no primary source confirmed in the opening pass. Logged on the Population
   page as open research leads (by design, per standards).
4. **Weapons desk** has one deep profile (Lockheed Martin) and no case file yet;
   housing/poverty desk is anchored by Flint + population-coercion cases.
   Both are queued research priorities, not seeded with unverified claims.
5. **killthepeople.com** (game) untouched and still has no custom domain/DNS —
   unchanged from audit state; out of scope for the .org brief.

## Verification evidence (2026-12-13, this session)
- `npm test`: 7/7 pass (health, search, entity/case APIs, graph edge sourcing,
  submission validation, honeypot + admin auth, www redirect).
- Production curl (via `--resolve` to Cloudflare anycast): home/case/map/
  population/lobbying/library/entity all HTTP 200; `/api/stats` =
  30 entities, 10 cases, 9 industries, 17 nodes, 12 edges; POST submission →
  `{"ok":true,"id":"054e7c04-…"}` then deleted from KV; admin list with token
  returned the test item, without token returned 401 (verified before deletion).
- Browser (workers.dev origin): title/H1 correct, zero console errors, library
  PFAS search = 7 records, money-map node click populated sourced connection
  panel, homepage + map screenshots inspected.

## Next priorities
1. Free/raise a D1 slot → apply schema+seed → enable DB binding (keeps KV path).
2. Zone hardening for THIS zone: DONE (min_tls_version=1.2, always_use_https=on).
   Account-wide audit §5.3 items for other zones (TLS 1.0, DNSSEC) remain
   awaiting owner approval and were not touched.
3. Research queue: Turner/Rockefeller primary sources; defence case file from
   GAO/audit records; alcohol lobbying desk; PFAS per-compound profiles;
   update lobbying dataset when OpenSecrets publishes 2025 finals.
4. Consider `killthepeople.com` → redirect or launch game (separate decision).
