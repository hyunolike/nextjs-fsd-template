# Independent spec review

Reviewed baseline b069d82e1b28b3dd16c0c01c050ee919a5b526b2 and M1–M8 checklist with a fresh-context native reviewer (template_spec_review).

Round1: P1 browser-applied cookies are not controlled by client auth generations; P2 missing write Origin contract; P2 _pages importing an _app DAL would violate layer direction.

Resolutions: refresh is Set-Cookie-free and supported single-tab auth controls are exclusive; copied stateless token revocation/cross-tab ordering are explicitly outside the demo. Add a browser delayed-refresh/logout/reload assertion. Reject absent/foreign write Origins. Root framework route orchestrates _app server data and _pages UI, and a negative import probe enforces the boundary.

Rereview result: LGTM. No same-context self-review was substituted.
