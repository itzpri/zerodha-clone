# Paper Portfolio – educational preview branch
Base: itzpri/zerodha-clone @ 880f4bdab574599261271991590cf01b9018f817.
This is a standalone, browser-local fictional demo. It is not an actual clone of
brokerage authentication, not an account service, and not a financial product.
The original frontend/dashboard components remain in source; the preview replaces
only their entry points and excludes original credential forms, brand assets,
network paths and API handlers from deployed output. The dashboard uses fixed fake
symbols and sample values. Virtual buy/sell, holdings, orders and cash persist
only to the current browser. No real-money action is available.

Deploy on a separate branch, Vercel framework Other, root ., build npm run build,
output dist. No environment variables or DB needed for this preview. Use Node 22
as specified in package.json. npm test runs the same shared reducer as the UI.
The optional browser smoke test runs from root after build: install Playwright
locally/externally and its Chromium runtime, then node demo/browser-smoke.cjs.
The test checks browser storage and no off-origin requests.

The existing Express/Mongo source is not included in dist and is NOT exposed as
a Vercel API. It is retained for follow-on development. For local development see
backend/.env.example: MONGODB_URI (legacy MONGO_URL supported), TOKEN_KEY, PORT,
DEMO_ALLOWED_ORIGINS. No credentials should ever be committed. For a genuinely
persistent future multiuser simulated portfolio, owner must authorize free
MongoDB Atlas integration in their own Vercel team; the integration should set
MONGODB_URI without anyone exposing its value. Before public API activation,
implement and test cached serverless connection lifecycle, exact origins/CSRF
and abuse limits, authenticated data isolation, atomic cash/holding/order
updates with server-authoritative fictional prices, unique compound indexes and
legacy data migration, logout/session handling; validate all end-to-end against
an approved test DB. Current local backend changes protect positions and improve
cookie/JWT/input validation but do NOT establish transaction safety or full
production readiness. No real trading or payment integration.
