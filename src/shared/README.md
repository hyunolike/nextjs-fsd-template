# Shared

Domain-neutral UI, transport, environment configuration and utilities. User/todo mock server state belongs in _app/server. Import each segment through its public API. Browser HTTP and memory credential helpers use the normal entry; server QueryClient construction uses api/index.server.ts to avoid pulling browser transport into SSR. Do not export server-only modules from browser-compatible entries.
