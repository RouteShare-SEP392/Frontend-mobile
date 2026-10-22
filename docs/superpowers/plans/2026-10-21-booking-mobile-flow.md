# Booking Mobile Flow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the booking demo with passenger booking, trip-specific driver review, and a shared booking/trip notification inbox.

**Architecture:** Use authenticated GraphQL documents and typed adapters with Apollo as the server-state owner. Keep only unsent search/form choices and a stable clientRequestId in local state. Reuse the existing trip detail/map picker and published-trip detail, with small focused booking and inbox components. The backend contract is completed first.

**Tech Stack:** Expo Router 57, React Native 0.86, Apollo Client 4, TypeScript, Goong map picker, Jest/React Native Testing Library.

**Spec:** ../specs/2026-10-21-booking-mobile-flow-design.md

**Backend prerequisite:** ../../../../Backend/docs/superpowers/plans/2026-10-21-booking-api-readiness.md must provide the schema and state behavior before real-device end-to-end verification.

## Global Constraints

- Only CONFIRMED bookings reserve seats; PENDING expires at planned pickup. Device countdowns never set server status.
- DRIVER_DECLINED shows a short editable driver explanation; SEATS_UNAVAILABLE and EXPIRED require no driver input.
- Exactly three FE rejection suggestions: "Không thể nhận yêu cầu này" (default), "Không thuận tiện đón tại điểm này", and "Không thể đón đúng giờ dự kiến".
- The driver reviews requests inside each PUBLISHED trip's detail; no IN_PROGRESS booking or live GPS navigation in this phase.
- Use Vietnamese UI copy, Apollo for server state, IDs in navigation, authenticated queries, 44x44 touch targets, accessible controls, and existing Goong picker.
- Show estimated cost as an estimate, never as final payable fare. The backend response determines mutation success and status.
- No new subscription, notification queue, RabbitMQ, or FE booking cache in Zustand.
- Do not commit, push, merge, amend, or squash without explicit user authorization for this work.

## Review Focus

- Retrying a timed-out booking mutation: reuse clientRequestId and show one booking, not duplicate success. Covered in Task 3 tests.
- Manual request reaching its deadline while screen is open: disable stale approval/cancel UI, refetch, and render only server-confirmed EXPIRED. Covered in Task 3/4 tests.
- Driver confirmation racing with another request: show the returned status/error and refresh the trip request list; never locally reserve seats. Covered in Task 4 tests.
- Push for inaccessible or deleted booking: authenticated fetch fails safely and returns to inbox without leaking content. Covered in Task 5 tests.
- Published trip has one remaining seat on only part of route: display availableSeatsOnSegment and disable an invalid party size, never global trip.availableSeats. Covered in Task 1/2 tests.

---

## File map

- `src/graphql/queries/booking.queries.ts`, `mutations/booking.mutations.ts`, `queries/notification.queries.ts` and existing trip query: exact backend contracts.
- `src/types/booking-api.ts`, `src/lib/booking-api-adapter.ts`: typed GraphQL shapes, display formatting and status/reason copy.
- `src/hooks/use-trip-results.ts`, `src/components/results/trip-result-card.tsx`: preserve matched interval and show segment capacity.
- `src/hooks/use-booking-preview.ts`, `src/components/booking/booking-review-sheet.tsx`: edit/preview/review before submit.
- `src/hooks/use-booking-detail.ts`, `app/booking/[id].tsx`, `app/booking-status.tsx`, `src/hooks/use-my-trips.ts`: server-owned passenger booking state.
- `src/components/booking/driver-request-section.tsx`, `driver-request-card.tsx`, `rejection-sheet.tsx` and `app/published-trip-detail.tsx`: trip-scoped driver review.
- `app/notifications.tsx`, `src/components/notifications/inbox-row.tsx`, `src/hooks/use-notification-inbox.ts`, `src/hooks/usePushNotifications.ts`: inbox and push routing.
- `src/stores/use-bookings-store.ts` and old mock-only booking paths: remove from the live flow after real queries replace them. Preserve unrelated demos and tests.

### Task 1: Typed booking contracts and search-match integrity

**Files:** Create booking GraphQL documents, types and adapter with unit tests; modify trip search query, use-trip-results and trip result card.

**Interfaces:** `BookingMatch` carries tripId, pickup/dropoff trip-leg IDs, nine-decimal fractions, snapped coordinates, planned times and availableSeatsOnSegment. `bookingPreview(input: BookingPreviewInput!): BookingPreviewDto!`, `createBooking(input: CreateBookingInput!): BookingDto!` and actor queries/mutations match the generated backend schema.

- [ ] Write failing adapter/search tests: a one-seat partial interval shows one seat even if trip.availableSeats is higher; selected match retains all route-position fields; search does not send explicit 10 km radii; malformed coordinates/date are rejected at the adapter boundary.
- [ ] Run `npm test -- --runInBand src/__tests__/booking-search-contract.test.ts`; expect the new assertions to fail.
- [ ] Add typed GraphQL documents and adapter; retain the match in Apollo/search state while route navigation passes only trip ID. Use backend default radius or explicit <=5 km.
- [ ] Rerun the focused test and `npm run typecheck`; expect pass and exit 0.
- [ ] Review the generated GraphQL schema names before connecting subsequent tasks; commit only when authorized.

### Task 2: Point selection and server preview

**Files:** Create use-booking-preview hook, booking-review-sheet component and focused tests; modify use-trip-detail, app/trip-detail.tsx and the passenger action of app/published-trip-detail.tsx.

**Interfaces:** `useBookingPreview(tripId: string, pickup: SelectedPoint, dropoff: SelectedPoint, seatsBooked: number)` returns server preview, loading/error/refetch and validated create input fields. A changed point invalidates the old preview. The confirmed Goong picker supplies SelectedPoint.

- [ ] Write failing interaction tests: proposed points appear on the map; changing either point calls preview again; stale preview cannot be submitted; invalid route retains the user's chosen points; review shows planned pickup/dropoff times, rests affecting the traveled segment, segment seats and "Chi phí ước tính"; both trip-detail entry points reach the same review path.
- [ ] Run `npm test -- --runInBand src/__tests__/booking-preview.test.tsx`; expect the new tests to fail.
- [ ] Reuse the confirmed point picker and route/map components. Keep the UI in a focused review sheet, not duplicated across two large detail screens. Remove the fixed fare formula from the submission decision.
- [ ] Rerun the focused test, `npm run typecheck` and `npm run lint`; expect pass.
- [ ] Review screen-reader labels, safe area and 44x44 controls; commit only when authorized.

### Task 3: Passenger submit, detail and cancellation

**Files:** Create use-create-booking hook and tests; modify app/booking-status.tsx, app/booking/[id].tsx, use-booking-detail, use-my-trips, home summary and mock store usage.

**Interfaces:** `useCreateBooking()` submits the preview's route fields with one stable clientRequestId per unchanged request. `booking(id)` and `myBookings(scope: PASSENGER)` supply passenger state. `cancelBooking(id)` returns the new BookingDto. Route to /booking/[id] after create succeeds.

- [ ] Write failing tests: network retry reuses the same UUID and never duplicates a booking; changed request generates a new UUID; create failure stays on editable review; PENDING says "Chờ tài xế duyệt, chưa giữ ghế" and shows the exact server deadline; CONFIRMED shows current estimate; REJECTED distinguishes DRIVER_DECLINED/explanation and SEATS_UNAVAILABLE; EXPIRED comes only from server; cancellation refreshes the booking.
- [ ] Run `npm test -- --runInBand src/__tests__/booking-passenger-flow.test.tsx`; expect new assertions to fail.
- [ ] Replace navigation-only submit, mock approval and mock cancellation with Apollo mutations/queries. Refetch on focus, foreground and mutation; refresh PENDING periodically and at its local deadline without setting status locally. Remove mock booking data from the live My Trips/home path.
- [ ] Rerun focused tests, typecheck and lint; expect pass.
- [ ] Review Vietnamese copy and loading/empty/error states; commit only when authorized.

### Task 4: Trip-specific driver request review

**Files:** Create driver-request-section, driver-request-card and rejection-sheet with tests; modify app/published-trip-detail.tsx, my-trips list/card and GraphQL documents.

**Interfaces:** `driverTripBookings(tripId, status: PENDING, first, after)` is owner-checked by BE. `myTripPendingBookingCounts` supplies tripId/count pairs in one query. `confirmBooking(id)` and `rejectBooking(id, explanation)` return BookingDto. Never derive a global count from one paginated page.

- [ ] Write failing tests: driver's trip card opens its own requests; requests sort by earliest pickup; confirm/reject buttons wait for server; rejection sheet has exactly three suggestions and default selected text, remains editable, sends final explanation; capacity-rejected/expired request disappears after refetch; another trip's request never appears.
- [ ] Run `npm test -- --runInBand src/__tests__/driver-booking-review.test.tsx`; expect new tests to fail.
- [ ] Render request section alongside saved route/schedule in published-trip detail. Keep map usable; do not simulate active GPS. Handle a failed confirm by refetching status and explaining capacity/deadline. Only render action buttons for PUBLISHED trips and PENDING requests.
- [ ] Rerun focused tests, typecheck and lint; expect pass.
- [ ] Review owner-only fields and trip-specific pagination; commit only when authorized.

### Task 5: Shared notification inbox and push navigation

**Files:** Create app/notifications.tsx, inbox-row, use-notification-inbox and tests; modify app/(tabs)/index.tsx, home header, usePushNotifications.ts, notification query/mutation documents and app/_layout.tsx.

**Interfaces:** `myNotifications(first, after)` returns bookingId or tripId; `markNotificationRead(id)` marks only the actor's row. Push data has notificationId and exactly one of bookingId/tripId. Authenticated target fetch determines final access.

- [ ] Write failing tests: bell opens inbox rather than send-test; unread/read row state changes after mutation; booking and trip rows open correct routes; foreground push refetches; push for deleted/unowned item shows a safe Vietnamese error and returns to inbox; pagination does not pretend a first-page count is global unread count.
- [ ] Run `npm test -- --runInBand src/__tests__/booking-inbox.test.tsx`; expect new assertions to fail.
- [ ] Implement cursor pagination, focus refresh and push routing after auth. Keep send-test only in developer/profile diagnostics. Never log push payloads containing identifiers or private location.
- [ ] Rerun focused tests, typecheck and lint; expect pass.
- [ ] Review deep-link behavior with app cold start and account switching; commit only when authorized.

### Task 6: End-to-end verification and cleanup

**Files:** Only files touched by failed checks; update relevant README/runbook instructions and the FE master context's stale mock-status statements.

**Interfaces:** Two-account flow against the completed backend contract and migrated PostgreSQL/Redis.

- [ ] Run `npm test -- --runInBand`, `npm run typecheck`, `npm run lint` and `git diff --check`; expect zero new failures. Run Backend build and focused tests from its plan.
- [ ] On Android dev client, verify passenger search -> preview -> request -> driver trip detail -> confirm/reject -> both inboxes and push tap; check one-seat/three-request automatic rejection, pending expiry at pickup, and stale preview conflict.
- [ ] Check automatic-mode creation, no network/Redis error copy, route-point correction, logout/account switch, foreground/background return, and that the current production screens contain no mock approval.
- [ ] Record actual device/migration evidence and unresolved limits; keep live GPS, IN_PROGRESS booking, payment and final fare outside this phase.
- [ ] Present the verified result for user review. Commit/push only upon explicit authorization.

## Dependency and merge order

Backend Tasks 1-5 land before FE real-device verification. FE Tasks 1-2 may use typed mocked responses while Backend work proceeds, but FE Task 6 requires the actual schema and migrated database. Review and integrate Backend before FE so GraphQL contract changes do not break the mobile build. These plans do not authorize commits or merges.
