# Booking mobile flow and backend readiness

Date: 2026-10-21
Status: Approved by user on 2026-10-21; implementation pending.

## Purpose and success criteria

Replace the mobile booking demo with a real passenger, driver, and notification flow. A passenger can choose valid pickup/dropoff points along a published route, inspect the planned times, seats and estimated shared cost, submit once, and follow the server-owned status. A driver can inspect pending requests for their trip and confirm or reject them before the planned pickup. Both actors can open the same booking from their inbox or a push notification. The design preserves the existing modular NestJS/GraphQL backend and Expo/Apollo frontend.

The backend booking commands, along-route search, per-segment capacity and basic notification inbox are implemented, but the mobile-facing contracts below and automatic rejection of requests made infeasible by a confirmation are not. Database migrations and the full device flow still need runtime verification. Do not label the feature complete until those checks pass.

## Business rules

- Only CONFIRMED bookings reserve seats. PENDING requests may exceed remaining capacity and do not promise a seat.
- A PENDING manual request expires at its saved planned pickup time. Confirmation checks the deadline under the trip/booking locks. The poller changes overdue requests to EXPIRED, currently on a roughly 30-second cycle. Device time is display-only; server state wins.
- Every transition to CONFIRMED, whether automatic creation or driver approval, rechecks remaining PENDING requests against CONFIRMED occupancy on each partial trip-leg interval under the same trip lock. Requests that no longer fit become REJECTED with reason SEATS_UNAVAILABLE in that transaction; non-overlapping requests stay PENDING. A cancellation never reinstates a rejected request.
- A new manual request that already cannot fit the currently confirmed occupancy must fail at creation rather than enter an impossible PENDING state. It still does not reserve a seat.
- Driver rejection and capacity rejection share REJECTED status but have distinct reason codes and copy. Driver rejection may include a short editable explanation; capacity rejection is automatic. EXPIRED needs no driver-supplied reason: the system derives it from the planned pickup deadline. No waitlist is introduced.
- This release accepts and reviews bookings only while the trip is PUBLISHED. The trip-specific request section is reusable in a future active-trip screen, but live GPS navigation, en-route matching and IN_PROGRESS booking are a separate design. Do not show an in-progress trip as accepting new requests or imply its pending requests can still be approved.
- Booking amounts shown in this flow are estimates. The final payable amount depends on actual boarded occupancy after the trip. Never label the estimate as a fixed total or promise a refund without a recorded outcome.
- Driver eligibility and ownership come from the authenticated backend identity. Driver review exposes only passenger details needed for the trip; avoid showing private data to unrelated users.

## Backend contracts and sequencing

1. Finish and verify the booking migration chain on a safe database before end-to-end mobile testing. Preserve historical bookings and stop on pending legacy notification rows instead of dropping them.
2. Add a read-only booking preview that accepts trip ID, passenger-selected pickup/dropoff coordinates and labels, and seat count. The server projects the points onto ordered route legs, returns leg IDs/fractions, snapped coordinates, planned pickup/dropoff times, minimum seats over the full interval, and the current estimated fare. Reuse the route and fare engines that booking creation uses. Preview does not reserve a seat; createBooking revalidates all data under the trip lock. If a point is ambiguous on a looping route, choose a valid ordered pickup/dropoff pair or return a clear validation error.
3. Add a driver-owned, cursor-paginated trip-bookings query with trip and status filters. Extend the actor-authorized booking DTO with pickup/dropoff coordinates, passenger display identity, rejection reason code, optional driver explanation, and current estimate. Keep phone/private profile fields out of the pending-request payload unless the trip flow truly needs them. Give the passenger list an explicit passenger filter or separate query so the user's driver-side requests do not appear as passenger bookings.
4. Persist nullable rejection reason code (DRIVER_DECLINED or SEATS_UNAVAILABLE) and nullable driver explanation. The rejectBooking mutation accepts an optional trimmed explanation of at most 200 characters; the server supplies the generic driver-declined text if omitted. FE presets are copy only, not separate business statuses or backend enum values. Automatic capacity rejection sets SEATS_UNAVAILABLE and no driver explanation. EXPIRED needs no new reason column; its cause is the pickup deadline. Confirming one booking and rejecting infeasible pending requests must be one transaction. After commit, enqueue a notification job for each changed booking and both stakeholders. The existing BullMQ commit-to-enqueue gap remains best effort.
5. Existing myNotifications/markNotificationRead support the inbox. Push payloads should include notificationId and its bookingId or tripId so tapping a push can navigate directly to an authorized detail query; never trust push payload alone for access. A foreground push refreshes the inbox. An unread count is optional; do not infer a global count from one paginated page.

## Passenger experience

**Search results.** Preserve the server match, including the matched route positions, pickup/dropoff times and availableSeatsOnSegment. Result cards show planned pickup time, distance to the proposed pickup, mode ("Xác nhận ngay" or "Chờ tài xế duyệt"), and minimum seats on the passenger's traveled interval. Remove the global trip.availableSeats value from passenger booking decisions. Correct the search request's explicit 10 km radii to use configured defaults or at most the 5 km ceiling.

**Trip detail and point selection.** Use one booking entry flow from search result and published-trip detail. A route map marks proposed pickup/dropoff points. Passenger may adjust both points with the existing confirmed picker. After a change, request a fresh booking preview and retain the edited choice if the server rejects it. Show the pickup/dropoff ETA, walking distance where available, scheduled driver rests affecting the segment, and a reminder that the driver is responsible for a safe/legal stopping place. Do not present every route coordinate as a certified stopping point.

**Review and submit.** Review sheet displays both locations, planned times, seat count, mode, expiry for manual approval, and "Chi phí ước tính". Manual copy explains "Chờ tài xế duyệt, chưa giữ ghế"; automatic copy explains confirmation occurs immediately if capacity still fits. Disable duplicate submit while in flight. Generate one clientRequestId for the intended submission and reuse it on network retries; generate a new ID only after the passenger changes the request. Show success only after createBooking returns a booking ID. A capacity or route-change conflict returns to editable review with a clear refresh action.

**Booking detail.** Route by booking ID and query the server. PENDING shows the exact planned pickup deadline and a countdown, with no "3–5 phút" promise. At the local deadline, disable conflicting actions and refetch; show EXPIRED only after the server confirms it. CONFIRMED shows the revised estimate and trip details. REJECTED distinguishes driver decision from SEATS_UNAVAILABLE and offers search again; EXPIRED explains the pickup deadline. Cancellation calls cancelBooking and renders the returned status. The demo approval control and mock cancellation are removed from the production path.

## Driver experience

In "Chuyến bạn đăng", show a pending-request count per trip. The actual request section lives inside that trip's detail screen, alongside its fixed route and schedule, so the driver stays focused on one trip. Sort pending requests by planned pickup, earliest first. A card shows passenger display identity, pickup/dropoff and planned times, seats, estimated cost, and approval deadline. Detail includes map positions for checking stopping feasibility. Confirm and Reject are explicit actions with loading/disabled states; neither action is optimistic. On confirm, the server may confirm that booking and automatically reject other overlapping requests; refresh the list and show the resulting counts. A request rejected due to capacity or expired on the server disappears from the pending list and remains visible in history. Automatic-approval trips have no approval queue.

Reject opens a bottom sheet with exactly three FE text suggestions: "Không thể nhận yêu cầu này" (selected by default), "Không thuận tiện đón tại điểm này", and "Không thể đón đúng giờ dự kiến". Selecting one fills an editable text field; the driver may use it unchanged or edit it before confirming. This is one short sheet, not a long reason catalog. The backend stores DRIVER_DECLINED plus the final explanation, and notifications/passenger detail display that explanation. Capacity rejection never opens the sheet. If confirmation fails because another action filled a leg or the deadline passed, refetch the booking and present the returned state. No local arithmetic decides capacity.

This screen is for a PUBLISHED trip, not a live-driving map. The same request section can be reused in a future active-trip surface, where route progress, whether a pickup is still ahead, and safe non-distracting interaction must be designed together. The current backend rejects confirmation once the trip is IN_PROGRESS and has no start-trip command; this release must not pretend to support approvals while driving.

## Inbox and navigation

The home bell opens a shared inbox for booking and trip notifications, replacing its send-test action. Rows show title, body, time, read state, and a clear target. Tapping a row calls markNotificationRead and opens /booking/[id] or the existing trip detail screen. A push tap opens the same target after authentication and fetches the authoritative record; if the target has been removed or access changed, show a safe Vietnamese error and return to the inbox. Refresh inbox on focus and on foreground push. Booking screens refetch on focus, app foreground and after mutations; PENDING screens also refresh periodically. No subscription service or second queue is added.

The mutation result updates the active screen immediately; inbox notification may appear later through BullMQ. Redis failure in the accepted post-commit enqueue gap may leave a booking transition without an inbox row, so notification delivery is not a source of truth for booking status.

## Component boundaries

- Backend booking preview, query and command services own route matching, authorization, capacity, rejection and fare estimates. Resolvers remain thin.
- FE GraphQL documents and typed adapters translate server data. Apollo owns booking/inbox state; Zustand retains only temporary search/form state and the stable clientRequestId for a pending submission. Navigation passes IDs, not whole server objects.
- Reuse the existing route picker, trip card, booking status badge, published-trip components and Vietnamese theme tokens. Extract a focused booking review sheet, driver request list/card, and inbox row rather than growing the current large screens.

## Validation

Backend focused tests: same-leg race with one remaining seat and three pending requests; disjoint intervals remain pending; automatic confirmation triggers the same rejection scan; cancellation does not reinstate; exact pickup-time confirmation expires atomically; driver rejection saves a default or edited explanation with DRIVER_DECLINED; ownership of driver query and booking detail; preview/create revalidation and estimate consistency; notification jobs emitted once per state change. Migration review covers legacy data and the rejection-reason fields.

FE focused tests: selected route positions reach preview and create; retry reuses clientRequestId; no success screen before mutation success; pending deadline refetch; driver confirm/reject, the three suggestions and editable explanation, and capacity conflict; inbox read/deep link authorization fallback; no mock approval or mock cancellation in the live flow. Run lint/typecheck and test key interactions on Android dev client. Do not run remote-database suites for small edits.

## Delivery order and limits

Complete the backend contracts and automatic rejection first, then passenger submit/status, driver review within trip detail, and inbox/deep links. Run a two-account end-to-end check against migrated PostgreSQL and Redis before declaring the flow ready. Payment, boarding/alighting, final fare settlement, chat, waitlists, real-time subscriptions, live GPS navigation, starting a trip, and booking while IN_PROGRESS are outside this scope. The future trip-start flow must define how unresolved PENDING requests are handled; the current expiry-at-pickup rule alone must not be presented as permission to approve after a trip starts. Existing standalone push-test diagnostics may remain in developer settings but not behind the production home bell.
