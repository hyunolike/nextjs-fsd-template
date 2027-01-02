# Verification

Baseline: dev b069d82e1b28b3dd16c0c01c050ee919a5b526b2. Environment: macOS arm64, Node26.15.1, pnpm10.33.0. No real user credentials or external identity/database service used.

- pnpm check: passed types (including fresh next typegen), ESLint, Prettier, Steiger plus4negative import probes,8unit files/27tests, and default production-disabled build.
- pnpm test:e2e:7passed against its own production-demo server/ephemeral key on port3179. Covered login/CRUD, cookie restoration after reload, no-JavaScript SSR visibility, wrong credentials without refresh, session-check network recovery, delayed refresh/logout/reload, foreign/absent Origin rejection and failed-logout retry.
- pnpm audit: zero info/low/moderate/high/critical warnings after direct and transitive updates. Vite8 is explicitly declared to avoid the old vulnerable auto-installed peer.
- Default production HTTP smoke on dedicated port3180: me/login/refresh/logout/todos APIs404, private route redirected to disabled login entry. No demo secret provided. Server stopped afterward.
- Independent spec and code reviews: LGTM after resolving spec gaps and two limited code rereviews.
- git diff --check: passed. Remote CI has not yet been observed at this documentation point. No merge or deployment performed.

Initial browser run had two failures: the automatic loading boundary hid streamed todo content with JavaScript disabled, and a broad alert selector matched Next's route announcer. Removed only the automatic route loading boundary (client pending UI remains), scoped the form-error selector, retained the visibility/error assertions and reran all cases successfully. Earlier sandbox FSD attempts hit EMFILE; the permitted no-watch execution passed. A probe expected the old public-api rule name; it now checks the current no-public-api-sidestep rule and exit1. Initial failures are not represented as successful runs.

Limits: bundled data is single-user/process-memory; mock refresh tokens are stateless and not a production revocation mechanism. Cross-tab auth command ordering and real provider/database integration are out of scope. CI runs on Linux and must be observed independently from these macOS results.
