# Tasks

Baseline dev b069d82e1b28b3dd16c0c01c050ee919a5b526b2, clean tree; user approved the audit implementation.

- [x] M1 Dependencies and runtime
- [x] M2 FSD layer and public API enforcement
- [x] M3 Demo server and Origin boundary
- [x] M4 Session lifecycle and races
- [x] M5 SSR hydration and runtime schemas
- [x] M6 CI and maintenance
- [x] M7 Full verification and independent review
- [ ] M8 Documentation and draft PR

Independent spec review found cookie-response race scope, missing Origin checks and an upward _pages→_app DAL dependency. The design now makes refresh cookie-free, serializes supported UI auth commands, adds Origin checks, and gives root route adapters all server orchestration. Rereview: LGTM.

Independent code review and two limited follow-ups: LGTM. Browser E2E final:7passed. Final full check passed (27 unit tests) and default-production HTTP smoke passed.
