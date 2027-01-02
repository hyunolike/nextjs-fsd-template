# Architecture

Root `app/` is the Next.js adapter. Application startup and demo server code belong to `src/_app`; page-specific UI belongs to `src/_pages`. The underscore names are recognized by the official FSD tooling. There is no custom `core` layer hidden from linting.

## Imports

Within src, dependencies point down: `_app → _pages → features → entities → shared`. Feature/entity slices do not cross-import. Global shell belongs to `_app/shell`; providers and session boot belong to `_app/bootstrap`. Educational action slices remain deliberately small; page-only composition stays in `_pages` and should be extracted only for actual reuse.

Root framework routes may import `_app` server entry points and `_pages` UI. This adapter orchestrates session validation and data loading. `_pages` must never import the application DAL upward. `app/api/**/route.ts` re-exports server handlers; business implementation lives in `_app/api`.

Each consumed slice/segment has a public API. Use `index.server.ts` for server-only exports; domain-specific demo state is not in shared. Server adapters carry `server-only` markers. Vitest mocks that marker for unit inspection; actual Next builds still enforce it. The normal shared/api entry is browser transport; SSR uses its server entry to construct a QueryClient without importing axios/token infrastructure.

`pnpm lint:fsd` runs Steiger and four negative probes: entity→app, entity→page, shared deep import and page→app server. A clean baseline alone does not prove a rule works. Probe files are removed even if a check fails.

## State and data

TanStack Query owns server data; Zustand owns session status and retry state. Forms own their inputs. The root todos route validates its refresh session, creates a fresh QueryClient and hydrates a minimal todo snapshot. Personal data is not shared-cached. Browser queries propagate AbortSignal to axios; external responses and write inputs use Zod.

The demo has one fixed user. Every data endpoint validates an access credential and that demo subject; the server-rendered page validates a refresh credential. Proxy's cookie-presence redirect is a convenience, not authorization. The process-memory todo adapter must be replaced for a real or multi-instance service.

## Session lifecycle

Bootstrap verifies /me, including a refresh attempt when only an HttpOnly refresh cookie exists. Checking, authenticated, anonymous and transient-error states are distinct. A network/5xx failure offers retry rather than deleting a session.

Access tokens are memory-only. Explicit login/logout or confirmed expiry advances a generation, invalidating earlier requests and refresh writes. Refresh calls are single-flight within that generation and have a5-second timeout; ordinary requests have10seconds. Logout clears private queries and invalidates in-flight work before sending its request. A failed logout remains a retryable logout error. Confirmed expiry clears app state/cache through an app-level listener, keeping shared transport independent of entities.

Refresh never emits Set-Cookie. A browser test delays refresh, logs out, releases the old response and reloads to prove the logout persists. Login/logout commands are mutually exclusive in the single-tab demo UI. Client generations do not revoke copied stateless refresh tokens or define cross-tab login/logout ordering. A production provider/session backend is required for those guarantees.

## Demo execution boundary

Development/test defaults on; production defaults off. Production demo mode must be explicitly selected with a non-example secret of at least32characters. Off-mode returns404 for all demo endpoints and a clear disabled login entry. No deployment config silently enables the demo.

jose issues and verifies purpose-separated expiring access/refresh tokens. Cookies are HttpOnly/Lax, with Secure in production. Browser write Origin must match APP_ORIGIN (if configured) or the request origin; missing/foreign origins return403, including login/refresh/logout. Behind a reverse proxy configure the fixed trusted origin. Secrets are server-only and never returned in DTOs or public env.

## Toolchain

Next/eslint-config-next16.5.3, React/DOM19.3.1, Node26.15.1 and pnpm10.33.0 are aligned. CI runs the same `pnpm check` on PRs and dev/main pushes, audits dependencies and runs an isolated production-demo E2E. Dependabot groups coupled framework packages into weekly PRs. Paid integrations and experimental framework flags are absent.

React Compiler, Cache Components/Partial Prefetching and ViewTransition can be evaluated separately with a measured use case; they are not prerequisites for this auth/CRUD template.
