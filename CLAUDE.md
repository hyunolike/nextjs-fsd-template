@AGENTS.md

# Working in this repo

Read docs/ARCHITECTURE.md before changing behavior. Root app/ routes adapt Next.js to src/_app (startup/server adapters) and src/_pages (page composition). Lower layers are features, entities, shared. No upward or same-layer cross-slice imports; use public APIs. Server-only exports use index.server.ts. Negative import probes validate actual enforcement.

Keep page-only logic local. Extract reusable actions to features and domain contracts to entities. shared must not hold domain mock data. Query owns server data; Zustand owns session status. Access tokens stay in memory and async work must honor auth generations. Demo defaults off in production; do not weaken that gate or write Origin validation.

Before completion run pnpm check and pnpm test:e2e for auth/route/data changes. Do not claim a production-ready auth provider or persistent database: the bundled adapter is an explicit single-user process-memory demo.

Development follows SDD and independent EGM review. Feature contracts/tasks/reviews live under docs/features/. Preserve approved decisions and existing user changes; record verification limits honestly.
