# Prototype rental requests

Implemented increment — 24 November 2026. Functional authority: PRD sections 7–9 and the dated prototype request amendment. Visual reference: Rental Request Review, Request Submitted, My Rental Requests and Request Details screens inspected in the user's Stitch project and downloaded locally for reference. Neighbourhood-discovery concepts are deferred.

## Working flow

Published item → Request rental → pickup/return dates and price review → Send rental request → Request sent → My rental requests / private request details. Accounts must be active and email-verified. Prototype publication must be explicitly enabled to send requests. History remains readable by its renter if the flag is later disabled. Owners cannot request their own items. Real identity/eligibility fields remain unchanged.

Date-only policy: `max(1, return calendar date - pickup calendar date)`. Monday to Tuesday is one day; same-day return is one day. Real calendar dates are checked without browser-timezone rounding. The server uses Asia/Kolkata for today's date and rejects past pickup, reversed dates and dates outside a specific owner availability window. There is no invented 2–10-day limit. Integer-paise calculations reject unsafe totals. Rent, refundable deposit, zero platform fee and proposed total are separate.

Every request remains `requested`. It reserves nothing and collects no payment. Owner decisions, negotiations, cancellation, reservation coordination, messaging, payment simulation and real payments are outside this increment. No response-time promises, ratings, rental counts or verification claims from design examples are implemented. Optional owner notes are omitted until that scope is agreed.

## Boundaries and storage

- Pages: `/requests/new/[listingId]`, `/requests`, `/requests/[id]`, `/requests/[id]/sent`; loading and safe error/retry states.
- Single new HTTP mutation: POST `/api/v1/me/rental-requests`. Same-origin, bounded JSON and strict Zod fields. Participant-only reads use services directly. Responses are private/no-store; protected pages are dynamic.
- UI passes a listing version, never an accepted client total. Repository rechecks active prototype visibility, self-request, availability, dates and amounts in a transaction and snapshots the proposed terms. A stale version or withdrawn listing cannot produce a new request.
- A listing `requestRevision` write coordinates request creation against concurrent publication/withdrawal using MongoDB's transaction conflict handling. It does not reserve dates, change the owner's edit version or advance listing timestamps.
- The `rentalRequests` model uses a SHA-256 key derived from renter and client-generated idempotency UUID as its unique `_id`. Replaying the same operation returns its original request even if the listing later changes; changed payloads using that key are rejected. Simultaneous duplicate creates resolve through MongoDB's unique `_id`. This prevents duplicate retries, not intentional separately keyed requests.
- Request rows store parties, immutable listing/dates/money snapshots, prototype marker and timestamps. DTOs omit party IDs and internal fields. Reads filter by renter ID; guessing another request ID yields not found. No addresses or private provider IDs are copied.
- Renter lists fetch 20 entries per page plus one to detect a next page, bounded to 1,000 pages to avoid unbounded offset queries. Proposed renter/date index is declared with autoIndex disabled; no live index migration was run.
- Photos continue through the active-public-listing proxy; withdrawn photos are not exposed through historical requests. The UI shows a placeholder when a photo is unavailable.

## Validation and acceptance

`node scripts/check-rental-requests.mjs` runs the actual service/repository/HTTP code against isolated transactional doubles. Covers day/paise/date boundaries, authorization, self-request, window/version/status rejection, concurrent idempotency, snapshot stability, cross-account isolation, origin/body/privacy checks. It does not read local secrets, send email or connect providers.

Live Atlas concurrency/rollback, authenticated two-account browser acceptance, responsive visual acceptance and provider image performance still require manual testing. No live rental request was submitted during implementation. Keep real rental launch disabled until genuine verification and the later booking/operational policies are complete.

Implementation checks passed: full ESLint, TypeScript, webpack production build, focused rental-request tests, existing draft-management, draft-journey and development-model-reload checks. Isolated HTTP smoke checks passed for public navigation and sign-in guards on all four new request routes. Authenticated browser and live database acceptance remain pending.
