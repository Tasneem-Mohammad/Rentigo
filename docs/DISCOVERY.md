# Published rental discovery

Implemented increment — 24 November 2026. Source: approved PRD and supplied Stitch Explore export.

Explore now shows published prototype listings, rather than mixing fictional examples with real results. Keyword searches title, description and category; category uses an exact match; pickup area accepts neighbourhood text. Filters are shareable GET parameters and run in MongoDB before the most-recent-100 limit. User text is escaped for literal, case-insensitive matching. Counts describe the displayed results, not an unbounded total.

The supplied layout informs the heading, filters, category choices, photo cards and responsive grid. Existing navigation and footer are preserved. Design-preview tabs, invented locality links, verification claims and marketing guarantees are intentionally excluded. No item-details screen was included in this export; its existing working page remains unchanged.

Loading skeletons, retry, empty marketplace and no-match states are included. Private and withdrawn listings remain excluded, and photos continue through the access-checking proxy without shared image optimization. Homepage samples remain labelled examples.

Date and distance filtering, rental requests, reservations, payments, identity checks and new sorting controls are outside this increment. No production services or data were changed. Browser acceptance with published listings remains required before considering the design accepted.

Validation: `node scripts/check-discovery.mjs` checks literal filters and public-query boundaries without live services. Existing draft-management checks cover withdrawal and private/public separation.

Validation results: ESLint, TypeScript, webpack production build, discovery checks, draft-management and draft-journey checks passed. Isolated HTTP checks passed for 27 navigable routes/filter URLs and focused Explore state checks. The legacy navigation script stops at its strict missing-item HTTP-404 assertion: Next streaming currently renders the unavailable UI with HTTP 200. This pre-existing item-route behavior was not changed. Visual browser acceptance and live filtered-data acceptance remain pending.
