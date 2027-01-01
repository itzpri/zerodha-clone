# Paper Portfolio – database-backed educational preview
Base: itzpri/zerodha-clone preview commit 7a23756fdf0bdb43491712d03f9d68a7ba9299fb.
Only fictional symbols, fixed example prices and virtual cash; no brokerage
affiliation, market orders, brokerage login, real credentials or payments.

## Vercel setup
Use Princy's own approved Vercel Hobby project only, branch vercel-portfolio-demo.
Never deploy unsafe original main. Framework Other, root ., build npm run build,
output dist, Node 22. Vercel root api/portfolio.js is a Node function, served
same-origin separately from static frontend and dashboard. Ensure project
routing permits the API and does not serve source or .env files.

Connect only Princy's already-provisioned free Atlas resource to Preview first.
Set server-only MONGODB_URI using its native integration (never paste into source
or expose in browser) and DB_NAME=zerodha_portfolio. Preview and production should
use genuinely isolated DBs/resources if both are enabled; this implementation
requires exactly zerodha_portfolio and is deliberately preview-first. No fallback:
missing/incorrect configuration or outage makes session creation/load/order fail
closed with generic 503. No key/connection-string logging.

Session: random 256-bit token, SHA-256 hash as database key, secure HttpOnly
SameSite=Strict __Host cookie, 30-day expiry, no personal fields/passwords. Session
is private to browser; cross-device recovery/login is not implemented. Public
random sessionTag is only a stale-request scope marker, not a credential.
Accounts use one document each; atomic revision compare-and-set updates cash,
holdings, order history and operation IDs, integer paise, server-priced fixed fake
symbols. Retry same operation UUID is idempotent even after reset; different
payload or different session rejected. Limits: 500 operations/session, 200
orders before reset, 1,000 approximate active session capacity, new sessions
expire 30 days after creation. Capacity check is best-effort under concurrent
session creation; production public abuse prevention should add rate limits/WAF.
Atlas Free is suited for low-traffic portfolio demonstration, has no guaranteed
regular backups and may pause on inactivity. No real transactions or data.

## Verification
npm test (8 unit/handler tests, using in-memory fake repository for CAS semantics).
npm run build (builds both CRA entries). node demo/bundle-smoke.cjs exercises actual
built UI + API handler + in-memory repo, not a real browser layout or actual Atlas.
For real verification, use approved Vercel preview URL plus HTTPS browser:
PAPER_TEST_URL=https://<verified-preview> node demo/browser-smoke.cjs (requires
Playwright and its browser). It creates only an anonymous fictional test session,
checks money/holdings/order history/reload/reset and no offsite requests. Also test
two independent sessions, concurrent duplicate/overspend, and persistence across
separate function instances against provisioned Atlas before promotion.
The existing Express/Mongo legacy implementation is retained as source but not
mounted on this deployment. It has no same-origin production integration and
must never be inadvertently made public. No output or metadata is a live-market
or brokerage product.
