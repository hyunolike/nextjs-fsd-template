<p align="center">
  <img src="docs/assets/readme-hero.jpg" width="960" alt="Next.js FSD Template — a friendly 3D coding robot assembling modular software layers" />
</p>

[![CI](https://github.com/hyunolike/nextjs-fsd-template/actions/workflows/ci.yml/badge.svg?branch=dev)](https://github.com/hyunolike/nextjs-fsd-template/actions/workflows/ci.yml)

Next.js 16 App Router with Feature-Sliced Design, a server-rendered todo demo, verified session bootstrap and executable architecture boundaries.

<p align="center">
  <img src="docs/assets/stack/nextdotjs.svg" width="136" height="44" alt="Next.js" />
  <img src="docs/assets/stack/react.svg" width="136" height="44" alt="React" />
  <img src="docs/assets/stack/typescript.svg" width="136" height="44" alt="TypeScript" />
  <img src="docs/assets/stack/tailwindcss.svg" width="136" height="44" alt="Tailwind CSS" />
</p>

<p align="center">
  <img src="docs/assets/stack/reactquery.svg" width="136" height="44" alt="TanStack Query" />
  <img src="docs/assets/stack/zod.svg" width="136" height="44" alt="Zod" />
  <img src="docs/assets/stack/nodedotjs.svg" width="136" height="44" alt="Node.js" />
  <img src="docs/assets/stack/pnpm.svg" width="136" height="44" alt="pnpm" />
</p>

<p align="center">Clear layers · Server-first data · Recoverable sessions</p>

## Start locally

Use Node 26.15.1 (see `.node-version`) and pnpm 10.33.0:

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000 and sign in with `demo@example.com` / `password123`.
The single-user demo needs no database or external identity provider. Todos live in process memory and reset when that process restarts. It is an educational backend, unsuitable for multi-instance/serverless persistence or real accounts.

Production defaults to **demo off**: private pages show the disabled entry and demo APIs return404. For a local production-mode demonstration, explicitly set `DEMO_MODE=on` and a randomly generated `MOCK_AUTH_SECRET` of at least32characters. Never use a real credential in this demo. Browser API calls default to same-origin `/api`; configure `NEXT_PUBLIC_API_BASE_URL` only for an HTTPS external API. Behind a reverse proxy, set `APP_ORIGIN` to the trusted application's exact origin.

```bash
DEMO_MODE=on MOCK_AUTH_SECRET="$(openssl rand -hex 32)" pnpm build
# Set the same explicit environment when starting that demo.
```

A real service must replace the mock auth and data adapters. The stateless demo does not implement refresh-token revocation, cross-tab auth-command ordering, account registration or persistent storage.

## What the example demonstrates

- Framework adapters in root `app/` and `proxy.ts`; recognized FSD `_app`, `_pages`, `features`, `entities`, `shared` layers in `src/`.
- Root route verifies the HttpOnly session and hydrates request-local TanStack Query data before client mutations begin.
- Access credentials stay in memory. Session checking, anonymous, authenticated and recoverable-error states are distinct.
- One refresh per auth generation, bounded network waits, cancellation and stale response rejection. Refresh does not rewrite cookies, and login/logout controls are mutually exclusive in the supported single-tab UI.
- Zod input and response contracts, minimal user DTO, server-only entry points and write Origin validation.
- RHF/Zod forms, Tailwind4/CVA UI, accessible field errors and retry states.
- Vitest/Testing Library, production-mode Playwright checks and actual prohibited-import probes against Steiger.

## Layout

```text
app/                  Next.js routes and server orchestration
proxy.ts              Optimistic redirect only; data auth remains in handlers/DAL
src/
  _app/               Bootstrap, application shell, demo server and API adapters
  _pages/             Page-specific UI composition
  features/           Reusable educational actions
  entities/           User/session/todo contracts and data hooks
  shared/             Domain-neutral transport, config, utilities and UI
```

FSD follows pages-first: keep page-only composition in `_pages`, extract when reuse warrants it. Existing small action slices remain as educational examples. `_pages` cannot import `_app`; root framework routes compose both. Import other slices/segments through their public API; server-only APIs use `index.server.ts` where needed.

## Checks

```bash
pnpm check              # types, lint, format, FSD+violation probes, unit tests, build
pnpm test:e2e           # dedicated-port production demo; ephemeral test-only secret
pnpm audit             # direct and transitive dependency advisories
```

Playwright uses port3179, creates its own server and never reuses a process already running there. Its demo environment is confined to the child build/server. Ordinary `pnpm build` stays demo-disabled. CI checks PRs and dev/main pushes; Dependabot targets dev weekly.

Individual scripts: `typecheck`, `lint`, `lint:fsd`, `format:check`, `test`, `test:watch`, `build`, `start`. `pnpm format` formats repository text files.

<details>
<summary>Repository thumbnail and artwork</summary>

[Download the social preview thumbnail](docs/assets/social-preview.jpg) · [Artwork sources and prompts](docs/assets/README.md)

<img src="docs/assets/social-preview.jpg" width="640" alt="Compact Next.js FSD Template sharing thumbnail with the matching 3D robot" />

</details>

## References

- [Architecture and tradeoffs](docs/ARCHITECTURE.md)
- [Contributing](CONTRIBUTING.md)
- [Modernization requirements and verification](docs/features/template-modernization/spec.md)
- [Official FSD Next.js integration](https://feature-sliced.design/docs/guides/tech/with-nextjs)
- [TanStack server rendering](https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr)
- [Next.js authentication](https://nextjs.org/docs/app/guides/authentication)

Original scaffold references: [seungmanchoi/nextjs-fsd-agent-template](https://github.com/seungmanchoi/nextjs-fsd-agent-template) and [Toss Frontend Fundamentals](https://frontend-fundamentals.com/code-quality/en/).

[MIT](LICENSE)
