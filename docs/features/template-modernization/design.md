# Design

Root app/ and proxy.ts are framework adapters. src/_app owns startup, server demo DAL and route implementations. src/_pages owns page composition; widgets and features remain educational reusable modules. shared contains no domain server state. Server-only code has a separate index.server.ts and marker.

Root app/todos/page.tsx reads the HttpOnly refresh session through the _app DAL, redirects unauthenticated requests, creates a request-local QueryClient and hydrates todo DTOs into _pages. Client axios is never used on the server to fetch private data. Personal results are not shared-cached.

Access tokens stay in memory. Each auth change advances a local generation. Requests and refresh capture that generation; late completions reject as cancellations. Shared infrastructure emits generic expiration events, while _app composes session state, Query cache and routing. Network failures remain recoverable errors. Login/logout UI commands are mutually exclusive; refresh issues no Set-Cookie.

DEMO_MODE is on by default only outside production. Production requires explicit on and a non-example >=32-character MOCK_AUTH_SECRET. Off-mode API requests return404 and private SSR returns the login entry. Every demo write validates Origin against APP_ORIGIN when configured, otherwise the request origin. Cookies are HttpOnly/Lax and Secure in production. jose performs token issuance/verification with explicit access/refresh audience separation and expiry.

No real user data, external identity services, payment or production deployment is involved. Browser tests generate a temporary non-production secret and use a dedicated port.

The first browser run found the automatic route loading boundary keeping streamed todo HTML hidden without JavaScript. This small demo now waits for server hydration data without a route loading.tsx boundary; client query loading and error/retry UI remain. The no-JavaScript visibility assertion is retained.
