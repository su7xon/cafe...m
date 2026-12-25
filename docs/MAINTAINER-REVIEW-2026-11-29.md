# Maintainer review, 29 November 2026

Scope of this pass: baseline verification of `master` at f574e94, review of community forks, and the
TypeScript / Rust / Go decision. It builds on `AUDIT-2026-11.md` and the performance commits made earlier the same day.
Everything below says what was actually run. Nothing was pushed or deployed.

## What was run (backend and web, this machine: 12 cores, 30 GB, Node 26.13.1)

| Check | Result |
|---|---|
| `tsc --noEmit` backend | clean, 3.1 s wall, 875 MB peak (incremental build, not a cold figure) |
| `tsc --noEmit` web | clean, 1.7 s wall (incremental) |
| Backend unit tests (jest) | 710 passed, 13 skipped (env-gated), 6.5 s |
| Web unit tests (node:test) | 110 passed, 0 failed |
| Backend eslint | no errors, 22.6 s, 3.0 GB peak |
| e2e suites, PostgreSQL 18 throwaway server, every `*_E2E` flag on | first run 565 passed, 17 failed (3 suites); after the fix below 582 passed, 13 skipped, 0 failed, 63 suites |
| Web build, mobile tests, load tests, Lighthouse | NOT run in this pass |

## Bug hunt: what was read and what was found

I read the refund, cancel/withdraw and sign-up paths. No new confirmed defect was found, and none is invented here.
- `refund()` serialises concurrent refunds with a row lock, counts gateway holds, links the gateway reservation in the same
  transaction, and caps loyalty-paid portions. It reads `order.status` before the transaction opens; a status change in that
  window cannot be produced by any path I found, so this is a question, not a finding.
- `withdrawOrder()` flips status with a conditional `updateMany` (open, no payments), so cancel racing checkout is refused.
- Sign-up is closed after first run (d49cda3), which also covers the one fork idea about closing registration.
Not yet reviewed beyond the existing passing e2e suites: gateway webhook duplicate handling, inventory deduction under
simultaneous checkouts, offline sync batch limits.

## Confirmed defect fixed: foreign-key blocks on PostgreSQL 18

Reproduced with the e2e suites against PostgreSQL 18: deleting an order that has a payment or refund, and deleting a staff
account with history, returned HTTP 500 instead of the intended 409 / 400. PostgreSQL 18 reports an `ON DELETE RESTRICT`
block as SQLSTATE 23001; earlier versions use 23503, which Prisma maps to P2003. Prisma does not map 23001, so the three
`P2003` checks never matched. Shipped Docker, CasaOS, .deb and MSIX installs pin PostgreSQL 16, so no shipped install was
affected; a self-hoster pointing `DATABASE_URL` at PostgreSQL 18 would have been. Fix: `common/foreign-key-error.ts`
(`foreignKeyViolation`, unit-tested for both shapes) used by order deletion and staff deletion, and by the constraint tests.
The remaining `sync-offline` failures in the first run were my own test setup (a unix-socket `DATABASE_URL` broke a
`prisma migrate deploy` subprocess); on TCP they pass.

## Fork evaluation

Method: all 30+ public forks were compared to `master` with the GitHub compare API and ranked by commits ahead of upstream.
The top eight were read by commit subject; only the diffs below were opened.

| Fork | Ahead | Content | Decision |
|---|---|---|---|
| infoteztarif | 36 | SaaS tenancy, trials, entitlements, AI copilot (closed PR #28) | Reject: breaks the self-hosted promise (no licence gating) |
| cyberlyadnan | 30 | multi-tenant SaaS rewrite, React Native app, billing | Reject: different product direction, 539 commits behind |
| chrisadm-code (grc-compatible) | 26 | Greek myDATA / fiskaltrust fiscal integration | Investigate: real regional feature, large and unverified here; would need a separate PR with tests and provider sandbox |
| iiamabhishek | 14 | Render/Supabase deploy, white-label, expenses widget | Defer: mostly deployment and branding; expenses overlap the Finance module |
| Anshik011 | 10 | Render/Vercel/Railway deploy config | Reject: hosting config for other platforms |
| DhrubaAgarwalla (burnout-pos) | 6 | QR fixes | Already adapted: refuse items from switched-off categories (8fcf4e9, attributed); proxy-hop trust and closed sign-up already exist upstream |
| Sandipan2005 | 6 | rebrand to Zest, CI | Reject: branding |
| motocarevietnam | 5 | Vietnamese default, GHCR images | Defer: a Vietnamese catalog could be offered as an additional locale through the existing catalog format; replacing Spanish/French is not acceptable |

Licence: the project is AGPL-3.0, as are the forks inspected; adapted code keeps attribution in the commit message.
Limit: I did not run any fork code. Decisions come from commit subjects and the diffs named above.

## Language decision

Measured earlier today (commit messages 8fcf4e9 and f574e94, not re-measured here):
- sales-daily grouping moved from Node to one SQL GROUP BY: 200k orders ~3.9 s to ~0.8 s. A database fix, not a language fix.
- xlsx export blocked the event loop ~270 ms per 10k rows and ~1.2 s per 50k. A worker thread cut the longest stall to ~10 ms
  for ~20% more wall time. PDF and CSV were measured and do not stall the loop.

Conclusion: stay in TypeScript. The two real bottlenecks were an in-application aggregation that SQL does better, and a
CPU-bound export that a Node worker thread isolates well enough. No measured hot path justifies a Rust or Go component, and
ordinary CRUD endpoints are database-bound. Rust would be reconsidered only if a profile shows a single pure-compute function
above roughly 20% of CPU on a realistic workload after worker threads are applied; Go only for a separate long-running
concurrent worker. Neither condition has been observed. No C. No prototype was built, deliberately.

## Remaining work, in priority order

1. Review webhook duplicate handling and simultaneous-checkout stock deduction (e2e suites for both exist and pass; the
   question is whether they fail on a deliberately broken version).
2. Profile sync batch import and CSV import with a representative 50k-row file.
3. Decide on the Greek myDATA fork as its own feature PR.
4. ~~Cold-cache typecheck timings~~ measured with `tsconfig.tsbuildinfo` removed: backend 2.7 s / 892 MB, web 10.5 s / 972 MB.
   Other build caches may still have helped, so treat these as warm-ish, not a true cold CI figure.
