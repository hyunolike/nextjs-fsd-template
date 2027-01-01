# Tasks

Baseline dev b069d82e1b28b3dd16c0c01c050ee919a5b526b2, clean tree; user approved the audit implementation.

- [x] M1 Dependencies and runtime
- [x] M2 FSD layer and public API enforcement
- [x] M3 Demo server and Origin boundary
- [x] M4 Session lifecycle and races
- [x] M5 SSR hydration and runtime schemas
- [x] M6 CI and maintenance
- [x] M7 Full verification and independent review
- [x] M8 Documentation and draft PR

Independent spec review found cookie-response race scope, missing Origin checks and an upward _pages→_app DAL dependency. The design now makes refresh cookie-free, serializes supported UI auth commands, adds Origin checks, and gives root route adapters all server orchestration. Rereview: LGTM.

Independent code review and two limited follow-ups: LGTM. Browser E2E final:7passed. Final full check passed (27 unit tests) and default-production HTTP smoke passed.

## README artwork follow-up

User requested cute3D illustration, technology logos and a sharing thumbnail. Scope: docs/assets and README only. Produce two matching original images with image_gen, use sourced vector logo paths, retain accessible text/alt labels, keep the sharing image below1MB and2:1, and record provenance. No application code change or full app-test rerun is needed; validate formatting, local asset references, SVG parse and dimensions, then visually inspect desktop/mobile README. GitHub Social preview is a separate repository setting and must be verified independently.

Delivered as draft PR #2: https://github.com/hyunolike/nextjs-fsd-template/pull/2 . The implementation commit232a825 passed GitHub Actions check/e2e (run53119418168). README artwork changes are documentation/media only; image references, XML, file sizes, aspect ratio and formatting are validated separately.
