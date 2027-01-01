# Template modernization

Approved from the 2027-01-01 audit. Requirements M1–M8 are tracked in tasks.md.

M1: stable security-patched dependencies and a pinned supported Node/pnpm toolchain.
M2: recognized _app/_pages FSD layers and enforced import/public API boundaries.
M3: zero-service demo; production demo defaults off, explicit mode needs a strong non-example secret; validate write Origin and data-level auth; no handmade token crypto.
M4: verified session bootstrap and transient-error recovery, single-flight bounded refresh, auth-generation rejection of stale token/cache writes, serialized single-tab auth commands. Refresh never writes cookies.
M5: root route verifies session and orchestrates request-local Query hydration; _pages never imports _app; runtime schemas and cancellation.
M6: dev/main push and PR CI, formatting, least permissions, dependency maintenance, isolated production-demo E2E.
M7: executable regression and browser checks with actual outcomes recorded.
M8: accurate docs and reviewable task branch/draft PR; no merge or deployment.

The mock remains single-user, process-memory data and stateless demo refresh auth, not a production identity provider. Cross-tab auth-command ordering and revocation of copied refresh credentials require a real provider/session backend and are outside this demo. Paid services, databases, experimental framework features and image generation are excluded.
