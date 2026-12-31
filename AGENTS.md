# RouteShare Frontend-Mobile - Agent Rules

- Mobile trip scheduling shares one 24-hour picker with one-minute precision. The publication sharing-rate controls step by 500 VND/km within server limits and preserve existing rates.

- Either mode supports automatic or manual approval. Both roles use the passenger-confirmed on-route meeting points; requested address labels are separate. Legacy trips retain along-route matching and existing bookings retain saved endpoints. For published stops, scheduled pickup departure is the appointment and booking/approval deadline; scheduled dropoff arrival is the estimated dropoff.

- Assistant account reads reuse existing owner authorization. Return ordinary data in chat and sensitive summaries with links to protected screens.
- In-chat driver publication is limited to single trips. Confirm a complete route preview explicitly and reconcile retries to the same persisted trip.

- Require explicit replacement of an ineligible saved vehicle when editing a recurring template.

- Assistant history and upcoming reads require explicit consent and default to both owned driver trips and passenger bookings. A requested role limits the query and cards to that role.

- Android assistant dictation uses `vi-VN`, inserts editable text, and requires explicit send. Stop dictation on exit or backgrounding.

- Open the same assistant chat from the Home header AI icon and Account tab. Show starter suggestions only in an empty chat and contextual controls during a conversation. Use Backend for chat and explicit confirmation. Keep criteria editable and open bookings by persisted ID.

- For approved recurring enrollments, passengers may request weekday changes within the driver template through the enrollment card menu. Keep one pending revision per enrollment and preserve the approved weekdays until the owner driver approves the latest revision. Rejection preserves the approved schedule. Approval applies the selected weekdays to future booking work, evaluates eligible already-published trips for newly added weekdays under the existing booking mode, and preserves bookings already created. An empty weekday selection uses the separate stop action.

- Passenger wallet history must distinguish booked fare from the change in available balance. Show the amount used from the hold and the recorded release as part of settlement. Driver history separates net wallet credits, cash receipts, and platform fees collected or outstanding.

## Scope and source of truth

- Keep AGENTS.md and master-context prose in English; keep agent instructions concise and preserve exact Vietnamese product strings as quoted examples. Store detailed business rules, formulas, UI flows, feature status, and examples in ROUTESHARE_MASTER_CONTEXT.md or existing design documents; do not append a feature diary here.
- Before architecture, database, API, business logic, or implementation decisions, consult the relevant sections of [ROUTESHARE_MASTER_CONTEXT.md](./ROUTESHARE_MASTER_CONTEXT.md). Confirm business changes with the user and update the master context immediately.
- Persist confirmed durable constraints in the workspace/root and affected repository AGENTS.md and master context, including Backend when applicable. Keep instruction summaries brief; do not duplicate full specifications.
- RouteShare shares costs on existing private trips with spare seats. Passengers pay only for their traveled segments. The platform fee is added to the booking base before applying the driver-funded discount.
- The driver-entered rate is the total passenger share per km, excluding the driver's own cost. Divide each segment's shared cost among actual passengers, excluding the driver and absent passengers. Empty segments incur no passenger charge.

## Working agreement

- Runtime UI and services must not fabricate trips, bookings, messages, personal places/contacts, balances, fares, upload URLs or successful provider actions. Use real API/user-entered data or explicit unavailable/empty states. Retain local frequent-route presets; fresh passenger searches start with blank endpoints. Unit-test doubles belong only to tests. SOS currently offers dialer assistance only; no simulated SMS, recording or admin alert. Unconfigured storage rejects upload/read requests instead of returning mock URLs.

- For new features and changes to business rules, databases, APIs or architecture, use Superpowers `brainstorming` to clarify requirements and edge cases. Write the spec in `docs/superpowers/specs/` and obtain user approval. Then use `writing-plans` to write the implementation plan in `docs/superpowers/plans/` and obtain user approval before coding.
- Execute approved plans inline with `executing-plans`. Use `test-driven-development` for business logic and regressions and `verification-before-completion` before claiming success. Do not spawn subagents or commit specs, plans or code without explicit user authorization.
- Use `systematic-debugging` before fixing complex bugs. Minor UI tweaks, copy edits and simple fixes may proceed directly when outside the scope requiring a spec and plan.
- Read only the files and context relevant to the request.
- Use YAGNI, DRY, and KISS. Explain meaningful benefits, costs, alternatives, and delivery risks; consider the March 2027 deadline and the 4-5 person team.
- Preserve unrelated work. Use feat/* branches for planned features and natural English Conventional Commit messages. Split commits by verifiable feature, including its focused tests; do not bundle fare finalization, receipt collection, early dropoff and breakdown into one feature commit. Explain dependencies/merge order.
- Prepare and test changes for user review. Design/plan approval does not authorize commits. Commit, push, merge, amend, or squash only when explicitly authorized for that work.
- The user runs FE/BE. Stop only servers/watchers started by the agent when no longer needed; verify ownership before stopping a process.
- Run focused checks. Do not run suites against remote Azure PostgreSQL for small changes. Test matching, cost allocation, state transitions, and authorization before claiming completion; use broader checks for major workflows or production changes.
- Review security/state flaws, concurrency, performance, and maintainability. Report actionable findings as Critical/Important/Minor with precise file/line, impact, and remedy; also identify sound patterns.
- If .codegraph/ exists, use CodeGraph before text search to locate/understand code. Otherwise skip it; do not index automatically.

## Frontend implementation

- Recurring enrollment forms display the server-provided pickup estimate and driver sharing rate as read-only. Passengers select offered weekdays and confirm the enrollment scope.
- Passenger booking review uses one recurring schedule row under the driver card to open the schedule and enrollment bottom sheet.

- Use strict TypeScript, function components/hooks, explicit props, and @/ imports. Avoid any; keep one primary component per file, roughly 150-200 lines, and extract business logic into hooks/pure helpers.
- Respect the lockfile's Expo/React Native versions and versioned official docs. Do not upgrade mid-sprint without team approval.
- Keep app/ for Expo Router screens/layouts. Do not add manual navigation containers/stacks; use typed params and pass entity IDs rather than entire server objects.
- Apollo owns GraphQL server data/cache/loading/errors. Zustand/Context holds local client state only; do not duplicate server caches or introduce ad-hoc REST clients.
- Native NestJS/Passport JWT authentication replaces Clerk. Inject Bearer tokens through Apollo and use expo-secure-store on native, never AsyncStorage. Keep configuration/secrets out of git; type API responses and validate boundaries where needed.
- Session changes cancel old Apollo operations and clear account-scoped cache before exposing the next account; persist credentials before allowing its requests.
- Prefer StyleSheet/NativeWind and existing theme tokens. Use stable IDs, virtualized lists for long collections, stable list callbacks, and cached/resized network images. Memoize for measurable benefit rather than everywhere.
- Use react-hook-form/zod for forms where applicable and preserve validated existing drafts. Keep root/stack error boundaries and crash reporting; never log PII, GPS coordinates, or tokens.
- All product text/errors are Vietnamese; mask raw backend/third-party errors. Passwords require at least 8 characters without arbitrary complexity. Follow the master context's Profile and KYC media security rules.
- Expected sign-in rejections belong on the form without console.error; search shows one seat-qualified result per trip.
- Provide accessibility roles/labels, at least 44x44 touch targets, safe-area handling, and keyboard avoidance.
- Preserve Husky/lint-staged checks. Run lint, typecheck, and focused Jest/React Native Testing Library tests; validate important native interactions on Android and report when device testing was not performed.

## Design system (colours, icons, buttons)

- Colours come only from `src/theme/tokens.js` (feeds `tailwind.config.js` and `src/theme/colors.ts`). Never hard-code hex in screens/components and never add colours directly to those two files; add or change a token instead.
- New code uses semantic tokens (`bg-primary`, `text-ink`, `text-muted`, `bg-surface`, `border-border`, `bg-danger-soft`, `text-warning-strong`, `colors.*`) and `neutral-*` instead of Tailwind defaults (`gray-*`, `red-*`, `amber-*`, `emerald-*`, `white`/`black`). Legacy `brand-*` classes remain valid until migrated.
- Render icons through `<Icon icon={X} size="md" tone="primary" />` (`src/components/ui/icon.tsx`); no free numeric icon sizes or raw colour props. Map markers may use `map-*` tones.
- Primary/secondary actions use `<Button>` / `<IconButton>` (`src/components/ui/`); do not hand-build `Pressable` + `ActivityIndicator` buttons. Need a new variant or token? Extend the shared component or `tokens.js`, never a local copy.
- Service tiles, empty states, and onboarding illustrations use `<UberTileIcon name=… size=… />` (`src/components/ui/uber-tile-icon/`), and tab bar / menu rows use `<UberGlyph name=… size=… tone=… />` (`src/components/ui/uber-glyph.tsx`). Artwork is RouteShare's own SVG; never trace or embed other apps' icons. UI controls keep `<Icon>`.
- Primary colour direction is pending team sign-off; token names are stable, so use them now.
- Screen building blocks: `<Screen header footer scroll keyboardAvoiding>` (`ui/screen.tsx`) for the safe-area frame and sticky footer, `<ScreenHeader>` (supports `leading`, `onPressTitle` and `variant="plain"`) for every stack header, `<LoadingState>`, `<ErrorState>` (`ui/states.tsx`) and `<EmptyState>` for the loading, error and empty states, and `Card` / `Segmented` / `ListRow` from `ui/primitives.tsx` instead of copying their class strings.
- `eslint-rules/routeshare.js` enforces these rules. `routeshare/no-active-on-view` is an error: an `active:` class on View/Text makes NativeWind create its own Pressable that swallows the parent's tap; use the parent Pressable's `({ pressed })`. The following are warnings to fix when a file is touched: `routeshare/design-tokens` (hex or white/black classes), `TouchableOpacity` imports, and Apollo imports in `app/`. Never add new warnings.

## Maps and location

- Shared mobile itinerary timelines retain full endpoint addresses, shorten repeated locality details only at intermediate stops, and align times to the right. Show departure and wait only for positive waits.
- Journey endpoint/rest markers reuse the shared mobile RouteMarker in maps, endpoint fields, summary cards and saved timelines. Origin dots use the shared dark-green center and pale-green ring; passenger pickup pins remain green; dropoffs/destinations use red pins; timelines use numbered amber circles for stops with known sequence. Driver maps use red-headed pushpins for passenger dropoffs and solid red teardrop pins for trip destinations. Keep GPS/navigation distinct and anchor circles at center, pins at tip.


- Use Goong in search/publishing, without silent provider fallback. EXPO_PUBLIC_GOONG_MAPTILES_KEY is client-side; GOONG_API_KEY stays on BE. Map/network failures need Vietnamese feedback and retry.
- Keep map rendering separate from form/list state. Reuse computed routes; price/panel/time edits must not trigger Directions. Endpoint changes invalidate confirmation and stale responses; keep the draft for correction.
- Location-capable maps check permission and GPS on entry and show a contextual hint only when unavailable. Open the permission dialog or settings through an explicit location action. Denial permits manual picking. Stop tracking offscreen or in the background.
- Mobile layouts must accommodate available width, system font scaling, safe areas and keyboards. Reflow critical text, statuses, prices and actions instead of clipping them.
- The location button follows the user; manual panning stops camera following while GPS keeps updating. GPS must not replace trip endpoints or repeatedly call routing/reverse geocoding.
- Use the shared journey marker palette and shapes; keep map controls clear of content.
- Shared map panels use 14%/50%/90%, initially 50%; update camera padding after settling without remounting the map. Android picker uses a hardware-accelerated Modal without competing entry animations; test repeated open/cancel and back navigation.
- Trip search results are the exception: keep the camera fixed across panel snaps and lower the panel only for user zoom.

- Driver capacity is displayed by partial route intervals from CONFIRMED bookings; published-trip summaries show offered seats rather than a fixed remaining-seat counter.
- Use server-grouped dropoff intervals only in completed driver seat history; preserve actual map pins.

- Booking approval mode is selected when publishing; do not expose post-publication mode changes or a booking-closure control.

- Driver publishing reuses shared route markers and driver-specific endpoint labels. Edit recurring time/weekdays at step 2; step 5 checks dates and confirms the batch in place. See the master context for compact layout and date-preview rules.
- In publishing step 1, selected options use a faint green surface and a green border. Selected vehicles also show a check mark.

## Configuration and itinerary display

- Recurring batches select exactly one nearest occurrence per chosen weekday in Vietnam time: include today only if its departure meets the configured minimum lead; otherwise use the same weekday next week. Never include both dates for one weekday or roll schedule conflicts forward. Server previews and transactional publication revalidate selected dates; expired previews require review, not silent substitution.
- Recurring previews exclude driver/vehicle conflicts without changing existing trips or template weekdays; a newly conflicting selected date blocks the entire submission for review. Templates persist across explicitly confirmed rolling batches; never auto-publish the next week. Template mutations use owner-scoped request IDs and transactional immutable change evidence.

- Publishing/search allow today plus the next seven Vietnam calendar days (through today + 7); recurring publication selects one nearest eligible date per chosen weekday, including today when its time meets the configured lead. See the master context.
- Use typed GraphQL settings, never database keys in FE. BE owns defaults/validation; do not silently replace configuration errors with defaults.
- New publishing drafts leave the per-km rate blank and require a driver-entered value within the backend-configured range.
- Passenger search leaves default endpoint radii and pickup-time windows to backend policy; do not duplicate filtering by account or recurring enrollment in the app.
- Search sort controls reorder the same server-filtered list. Rank time by absolute pickup offset; do not maintain a separate client search window.
- Confirm the original route before adding rest stops. Show BE's allowed corridor, live pin feedback, and a visible confirmation action; BE remains authoritative. Consult the master context for the five-step wizard and configured limits.
- Preserve chosen stop departures. Route/ETA changes that invalidate them must block publishing and request correction; do not silently change appointments or add itinerary content after publication.
- Display the saved route and ordered rest schedule in trip details/search. Passenger segment ETA must include the applicable rests exactly once. Do not claim booking/settlement is implemented just because itinerary display works.
- Booking review preserves searched seats and overlays the green passenger segment on the grey full planned route; no driver endpoint markers or legends. Use plain colored pins, initially fit the full route, and keep review read-only (no endpoint picker); no new Directions calls or live vehicle tracking.
- Booking review shows one server-measured pickup-to-dropoff polyline distance, no endpoint offsets, and the published approval mode at the booking action.
- Manual PENDING requests expire at planned pickup and do not reserve seats. After one booking is confirmed, the backend rejects other pending requests whose full route intervals no longer fit; show `SEATS_UNAVAILABLE` distinctly from driver rejection.
- Put request review inside each PUBLISHED trip's detail. Driver rejection uses three editable FE text suggestions; live navigation and IN_PROGRESS booking are later scope.
- Rest stops do not limit pickup/dropoff or automatic approval; drivers remain responsible for safe/legal stopping. Home's Publish action uses cached Me/driver approval to open publishing or driver profile; BE still enforces eligibility.

- Driver maps show all CONFIRMED passenger pickup/dropoff points through owner-authorized data, independently of list pagination; reuse saved route geometry.

- Passenger and driver map pickers use a lifted pin at the visible map center during gestures. Resolve the settled point once after motion stops. Keep route validation and explicit confirmation before changing the form. Size the sheet to its content.

- After booking creation, clear search/review history and keep Home directly below booking detail. Reuse signed avatar/vehicle-photo URLs; push the persisted notification title/body.

- Keep mobile tests focused on business invariants and reported regressions; avoid callback-only, copy-only, and obsolete interaction smoke tests.

- For the upcoming active-trip release, follow the confirmed active-trip section in master context: fixed booked-seat charging after code-verified boarding, separate appointment/live ETA, foreground tracking, pre-boarding cancellation, and reported absence without automatic fault. These design decisions supersede earlier conflicting summaries; implementation is development-gated pending native acceptance.
- Vehicle GPS access is limited to the owner driver and their CONFIRMED, not-yet-alighted passengers while the trip is active. Revoke on cancellation, reported absence, alighting or trip termination, including direct API/cache reads. PENDING passengers have no access.
- Boarding uses a booking-bound four-digit Redis code (leading zeroes allowed), separate from login OTP, with five failed guesses per five minutes. PostgreSQL BOARD is authoritative; invalidate access on terminal state, clean Redis after commit, and reissue to the passenger after Redis data loss without a driver bypass.

- Publishing suspension uses a blocking modal over the page; acknowledgment returns Home without requests. Coalesce eligibility checks with a 30-second cooldown; keep network retries separate and backend checks authoritative. See master context.

- Passenger live maps distinguish a blue own-position dot, green pickup pin and a dedicated vehicle icon; retain actual coordinates at overlap and never infer boarding from GPS proximity. See the master context for the agreed palette and deferred BOARD transition.

- Journey reviews target the booking holder per booking: passengers may review after verified ALIGHT; drivers review eligible boarded bookings individually after trip completion via one batch UI. Reviews are optional, require explicit stars and a written reason at 2 stars or less, exclude canceled/absent bookings and must be authorized/deduplicated server-side. See master context; implementation is development-gated pending native acceptance.

- Platform fee defaults to 10% per booking through system settings; snapshot the rate when publishing and add the fee before applying the driver-funded discount. See master context.
- Driver active panels use a compact expandable sheet with visible pending-request count; passenger phone/avatar projection is owner-driver-only. Preserve shared map defaults; see master context.
- Passenger active panels show the driver avatar and vehicle photo with fallbacks and offer confirmed booking cancellation only before verified boarding.
- Start controls must distinguish early, eligible and overdue states; keep the 15-minute window, backend-authoritative terminal states and bounded foreground synchronization. See master context.

- Booking appointments come from the accepted, server-validated pickup preview; search time and live ETA must never overwrite them. See master context.

- Active maps use validated saved-route progress: blue remaining relevant route, grey context/traveled route, vehicle arrow, and server-BOARD-driven passenger presentation. See master context.

- Do not poll empty active-trip lists. Refresh on focus/foreground and related push; stop terminal/revoked tracking. See master context.

- Distinguish transient active-query failures from revoked access; use bounded foreground recovery and screen-owned completion.
- Review invitations refresh by event without polling or discarding open drafts.

## Journey completion and collection

- Flow 6 requires authoritative BOARD/ALIGHT and COMPLETED bookings for v2; legacy CONFIRMED bookings remain eligible without rewriting historical fare inputs. Drivers also require Trip COMPLETED. Reviews never gate completion/payment or automatically change conduct eligibility. Keep journey continuation in Flow 5.

- For normal policy-versioned dropoff, use the published pickup/dropoff stops or the confirmed along-route points, never search addresses. Show one driver confirmation for ALIGHT and cash received using the server quote. Recheck cash due under lock and persist ALIGHT, final fare, receipt, fees and inbox atomically. Wallet-paid and zero fares need no cash confirmation. Preserve separate collection for outstanding fares and early exits.
- Preserve finalized fares and historical BOARD occupancy. Require receipt confirmation for payable finalized fares before completing a dropoff-settlement trip; never infer receipt or passenger fault from lifecycle status.
- Keep "Chưa thu" as a status only on the mobile receipt screen. Require explicit confirmation of the amount and actual receipt method; route payment disputes to support.
- Voluntary early exit requires passenger consent to the point/amount/retained booked-route obligation plus driver exit confirmation. Remaining-interval base obligations cover later passengers even if unpaid; charge only uncovered costs, possibly zero. Distinguish financial obligations from physical occupancy and receipts; see master context.
- Zero covered bookings require no receipt and add no duplicate platform fee. Breakdown waives onboard bookings only; preserve previously alighted finalized debts, including uncollected amounts, without automatic fault/refund.
- Keep app labels short. Driver fee-remittance and provider integrations are deferred; no wallet/escrow or overdue publishing restriction is included.
- For direct VietQR use only booking-authorized server data; scanning never confirms payment. Display the recorded receipt method in history.
- Show approved drivers their platform fee balance on Account, monthly replenishment and receipt-based reports. Never show a top-up request as credited before reconciliation.
- Keep the driver's VietQR destination distinct from the RouteShare top-up account; chart only server-reported receipt buckets.
- Snapshot payable rounding on new bookings. Round the base, fee, and discount for new bookings to whole VND and sum those values for the payable and receipt. Preserve prior booking policies and finalized settlements. Apply the additive rounding migration before deploying booking writers.
- Apply the additive settlement migration before upgraded writers; retain legacy behavior for existing versionless active trips. Native two-device acceptance remains required; do not imply the application/cloud DB was migrated.

- Historical details reuse authorized persisted booking/driver totals; keep finalized fares separate from receipts, preserve missing data, and never display sample money. Show the saved route map directly above passenger journey points. In booking history details, show the booking timestamp in the header and the vehicle type, saved booked distance and actual or estimated duration below the map. Show times only in the itinerary, with estimated dropoff before actual dropoff. Driver history details use a scrollable summary with a compact saved-route map, itinerary, passenger bookings, and an expandable “Sau phí nền tảng” row showing confirmed receipts minus the full platform fee due in both the history list and the collapsed detail row. Keep gross receipts and platform fees separate in the breakdown. Render compact booking rows with percentage-only discount tags and expand discounted rows for price details. Show cash for confirmed receipts under the cash-only flow. Keep reports scoped to individual bookings and show the driver’s submitted review inline. No historical GPS tracking or Directions requests.

- Rating visibility uses persisted per-role review counts, never ride counts. Batch counts per GraphQL request; keep missing counts distinct from zero and refresh rating data after review submission without polling.

- Sent-review history is JWT-owner-only, read-only and cursor-paginated. Ratings of 1-2 stars require a trimmed written reason in both app and backend before any review write; preserve existing review eligibility and deduplication.

- Planned published-trip editing keeps vehicle, offered seats and the published per-km sharing rate fixed. Route changes or schedule changes beyond the configurable tolerance replace the trip and cancel affected bookings with typed reasons; see the master context before implementing.

- Planned recurring publication uses one immediate, all-or-nothing API submission to create all selected dates in each driver-confirmed seven-day batch, using one nearest occurrence per weekday in Vietnam time; do not enqueue separate trip-generation jobs. Show per-date outcomes and conflicts without shifting departure times; canceled occurrences must not regenerate automatically for that template/date.

- Planned recurring and published-trip changes are audited for post-action admin oversight, not pre-approval or automatic fault/penalty; see the master context for required change and notification evidence.
- Published route/time edits close at or within `tripEditCutoffMinutes` (default 30) before either the current or proposed departure, even without bookings. Recheck with database time under the trip lock; successful idempotent replays remain valid. Closing editing never cancels a trip; cancellation retains its separate reason/confirmation and historical BOARD guard.
- Mobile date labels use “07 Th11 2026” and date-time labels use “23:58, 07 Th11 2026”. The mobile notification inbox groups cursor-paginated items by Vietnam calendar day. Use gray dividers, event icons on the left, and title and time above the message preview. Use a light green row background for unread items. Opening persisted notification content must not depend on mark-read or subject-detail network requests; navigation to the subject remains explicit and authorized by its destination API.
- Publishing exposes single/recurring mode at the first wizard step, preserves the shared draft on mode changes and hides mode switching for published-trip editing. Driver Home labels the existing recurring entry "Chuyến định kỳ"; recurring publication still requires explicit seven-day batch confirmation.

- Driver active sheets place breakdown and eligible pre-boarding cancellation in a compact upper-right overflow menu; keep next-stop and boarding/alighting actions primary. Opening the menu performs no mutation; retain explicit confirmations and existing server eligibility.
- “Khách quen” shows up to five recent eligible passengers who have no saved preference with the current driver, ordered by their latest verified ALIGHT. Show avatar, name, verified shared ride count and latest shared date for suggestions and saved passengers. Show the effective discount once with a tag icon for saved passengers and reuse the discount form for direct addition or editing. Keep saved preferences, including disabled ones, in the saved list.

- Recurring template deletion archives the owner's template, stops future publication and reminders, and sends each affected passenger one notice. Preserve existing trips and bookings.

- Do not collect emergency contacts or gate trip publication or booking on them. Keep active-trip SOS dialer-only and separate from post-trip support.

- Show schedule conflicts as soon as the driver selects a vehicle and departure with a known route ETA, or the passenger has a pickup/dropoff ETA. Revalidate at write time. Driver and vehicle trips use the existing inclusive 30-minute buffer. Passenger bookings check against confirmed pickup-to-dropoff intervals without that buffer. Unpublished recurring templates do not reserve time.

- Home upcoming trip cards show “Định kỳ” from server recurring trip metadata and use a small green departure or pickup dot with a red destination pin.

- Planned chat uses one private conversation per booking and a separate conversation per recurring enrollment. Booking chat opens on CONFIRMED and follows the server-owned send cutoff in master context. Enrollment chat permits sending from driver approval until the enrollment stops. Initial chat uses a dedicated screen with text and preset replies. Booking confirmation and trip start appear as system milestones without extra push. Follow master context for chat history access, server-configured message retention, generic chat push and report entry points.

- Chat message alerts use transient push delivery and never create notifications inbox rows. Persist push delivery intents separately from inbox records. Booking and trip lifecycle notices retain their existing inbox behavior.
- Chat overflow exposes reporting and a confirmed “Ẩn cuộc trò chuyện với tôi” action; the server owns participant visibility.

- Post-trip support callbacks use only the verified account phone of the reporter. Mask it in the form and restrict full access to admins handling the case.
- Post-trip support uses a DB-seeded, admin-managed topic and issue catalog. Keep payment and other primary topics visible at the top level. Other covers unmatched issues. Configure required answers per issue and allow immediate submission for safety issues.
- Post-trip support is booking-scoped for passengers and for driver issues involving a specific booking. The owner driver may report a trip-wide safety issue from the detail of a trip that ran. Apply the one-open-case rule per reporter, subject and issue.
- Let reporters reopen resolved post-trip support cases with a short reason, subject to the one-open-case rule.
- Use a shared post-trip support queue with safety priority and one assigned admin per case.
- Post-trip support shows three case states: "Đã tiếp nhận", "Đang xử lý" and "Đã có kết quả".
- The assigned admin may reclassify a post-trip support case with a recorded reason while preserving the original reported issue.
- Post-trip support intake accepts a description and up to three optional private photos. Keep submitted photos with the case and restrict reads to the reporter and assigned admin.
- Post-trip support records admin handling and results. Contact takes place outside the case workflow. Case actions leave fare, receipt and account state intact.
- Publishing a post-trip support result requires a reporter-visible response and allows an optional admin-only note.
- Allow post-trip reports for eligible trips and bookings in history without a separate submission deadline.
- Show up to five server-filtered incident subjects per role and link to trip history for older entries.
- Allow booking-scoped post-trip support for previously confirmed bookings with a scheduled pickup, including later cancellations and recorded absence. A verified ALIGHT makes the booking eligible for post-trip support even while the trip remains active.
- Track both passenger and driver support cases under "Tài khoản" > "Yêu cầu hỗ trợ". Trip history and case notifications link to the relevant case there.
- Show conduct decisions only in the affected user's own history. A support report does not deduct points or grant access to the other participant's decision.

- Post-trip support follows existing mobile and admin UI patterns. Keep mobile intake compact and accessible, and give admins a filterable queue and case details with the evidence and handling history needed to resolve reports.

- Use “Tải biên nhận PDF” for eligible passenger bookings. Label the payment method from persisted booking payment evidence.
- Use a fixed conversion of 1 VND per wallet unit. Display wallet amounts with a dedicated RouteShare 3D or 2.5D coin icon in place of the written unit “xu”.
- On withdrawal request, move the requested wallet units from available to pending withdrawal. Only available units can cover fees or another withdrawal. Eligible drivers initiate automatic bank withdrawals through payOS Payout. Complete the withdrawal on confirmed transfer success and release the hold on confirmed terminal failure. Retain the hold while the outcome is unresolved.
- The minimum per wallet withdrawal request defaults to 10,000 VND. Apply the configured minimum at submission; later changes apply to new requests.
- Drivers select a listed bank and verify the account number through Casso before saving. Show saved withdrawal destinations as compact masked rows. Open destination entry in a modal and look up a valid account when its field loses focus. Display the returned beneficiary name read-only and clear verification when bank or account number changes. Enforce one saved destination per driver, bank BIN and account number. Drivers may withdraw to any of their verified destinations regardless of beneficiary name. Admins do not approve destinations. Snapshot the verified destination on the withdrawal request.
- The planned minimum available wallet balance for new trip publication defaults to 50,000 VND and is configurable through system settings.
- Handle wallet rejections on final publication. Push top-up over the existing draft and preserve step 5 and selected dates for explicit retry.
- Use payOS collection to create a unique VietQR payment request for each wallet top-up. Offer a bank app picker through Casso Deeplink with payOS checkout as fallback. On provider-confirmed receipt, record the full deposit, settle outstanding platform fees first, and credit the remainder to available balance.
- Keep the existing Wallet tab. Prioritize available balance, deposit and withdrawal actions, publication balance guidance, and the five latest transactions with access to full history.
- Show the current available balance on the withdrawal form. Display server-provided transaction codes and timestamps in history; show a refund only on journal-backed evidence.

- Generate passenger receipt PDFs on demand through BullMQ. Use the PostgreSQL receipt record as durable work state, recover due records when queue work is lost, and reuse one private PDF per booking and document version.

- Use original RouteShare branding, icons and artwork in passenger receipt PDFs.

- Generate a new receipt PDF version on the next export after a passenger submits a review following the initial export.

- Round the platform fee receivable for wallet collection once per booking to the nearest 100 VND, with 50 VND rounded up.

- Preserve backend-provided totals, finalized payables, confirmed receipts and wallet fees. Show estimate components to the nearest whole đồng and omit the rounding row. Never infer missing historical components.
- Expand estimate details inline in booking review and passenger booking detail. New vehicle registration only offers types supported by an approved license.

- RouteShare bears payOS payout service charges. Hold and transfer the full requested withdrawal amount. Track provider charges separately from driver wallet balances.

- Show driver trip proceeds after platform fees and display each posted fee debit in wallet history. Link the trip booking and its wallet entries in both directions.

- Show the passenger payment amount on the driver receipt confirmation screen. After confirmation, show the actual posted platform fee debit in wallet and trip history.

- Place “Nhận cước qua VietQR” in the approved driver profile. The wallet contains the destination for withdrawing wallet funds. Show wallet opening requirements and a direct driver profile action before activation.

- Planned passenger wallet fare payments apply to individual bookings requested on the planned pickup date in Vietnam time, including those on trips published from a recurring template. Enrollment-generated bookings do not use wallet holds. Reserve the consented maximum fare when creating the booking request. Insufficient funds prevent request creation. Release the hold when a request is rejected, expires, or is canceled. Passengers may change payment method before verified boarding. If a driver schedule change moves a retained wallet booking outside its eligible pickup day, release the hold, switch to cash, and notify the passenger. If the finalized fare exceeds the hold, release it in full and mark the booking as unpaid cash. On successful wallet settlement, allocate the fare to the driver and platform wallets and release the unused hold to the passenger. Settle on driver-confirmed alighting and reuse post-trip incident reporting. Release any wallet hold immediately when the booking ends without a fare due. Passengers may request withdrawal of their available wallet balance.

- Before handing off UI changes, review the rendered flow when available and iterate on hierarchy, readability, spacing, and action clarity. Check narrow widths and larger text. Report any visual checks still pending.

- Group related changes for each delivery phase on one feature branch per affected repository. Add focused commits to that branch and use one pull request into main for the phase.

- New publication drafts default to the server minimum sharing rate per km. Preserve manually entered and saved rates.

- Filter vehicle classes and offered seats in SQL before the bounded search scan. Preserve ordered, radius- and time-qualified alternatives through interval capacity and priority checks. Schedule one pair per trip per round. Choose each trip's shortest fully measured combined Goong bike access, keeping geographic order for ties or unavailable routes.
- Rank trips by both-end proximity tier, absolute pickup-time deviation, then complete access distance before applying the admin result limit. Use geographic fallback after measured routes within the same tier and deviation. Mobile mirrors this order. Preserve confirmed endpoints, label straight-line fallback and estimate walking at 75 m/min; never deny booking based on estimated access time.

- A trip with intermediate rests uses published stops. Without rests, the driver chooses along-route pickup and dropoff (default) or endpoints only. Restore the last no-rest choice when the final draft rest is removed. Freeze policy on publication and keep approval mode independent. Along-route passengers may adjust both suggestions on the saved route. Preserve existing bookings and published policies.

- Pickup surcharge is a server-configured whole-VND amount per booking with verified boarding. Show and snapshot it at booking; credit it in full to the driver after fees and discounts.

- For published rest stops, show a suggested point on the original routed baseline alongside the original pin. Only apply the suggested position when the driver confirms.
- A waypoint distance of 0 disables the rest-stop corridor.

- Maps use rounded outlined routes (4–8 logical pixels plus casing), hide intermediate dots through zoom 11 and show amber 7–11 pixel dots with thin white borders above it. Show compact names from zoom 16. Tapping a stop on interactive route maps focuses it at zoom 17 or closer within camera limits and reveals its number and available details. Align only the display center within 10 m of the route, otherwise draw a dashed connector. Preserve saved coordinates.

- Use “điểm dừng” consistently for planned intermediate stops in Vietnamese UI and server messages. Preserve user-entered place names.

- Mobile trip publishing inserts each new intermediate stop on the nearest leg of the current polyline using local projection and one preview with whole-route caching while preserving existing stop order, IDs and departure choices. Manual reordering takes precedence. Show compact stop labels from zoom 16.
- Publication previews show prominent local times beside stop names, dates at day changes, departures only for waits and a shared illustrated vehicle card with one uncropped image in a full-height right panel blended into the pale green background. Use a type icon only when the photo is unavailable.

- Pickup access warnings are advisory. A new passenger booking must honor the submitted whole-VND estimate or require a fresh preview. Preserve exact retries and legacy clients.

- Recover uncertain passenger bookings by authenticated owner and client request UUID only. Never resubmit automatically. Refresh search results on focus or foreground after 60 seconds or a definitive availability rejection. Do not poll.

## Planned meeting choices and stop handling

- Group published-stop options by dated trip. Show one eligible pair per distinct suggested pickup with its interval seats, fare and door-to-door time. Expand up to N for a single trip and initially show one per group for multiple trips. Rank pairs within a trip by reachability, total access distance, overall duration and pickup time deviation. Allow editing both ends in results and booking review. Show N distinct suggestions per end including the current choice, with “Xem tất cả điểm hợp lệ” beyond N. Never silently replace a choice. Zero-wait intermediate stops require one verified driver action if empty. Otherwise process alighting before boarding and close after all obligations resolve without a separate departure tap. Positive waits retain arrival and departure. Admin controls meetingStopSuggestionLimit (integer 1–6, default 3) in system_settings under trip.search_meeting_stop_suggestion_limit. It limits initial suggestions per end only.

- Search map previews reuse saved driver geometry, ordered passenger segments and available access paths. Never request Directions for display.

- Recurring templates and both history timelines show two intermediate stops initially, with independent expansion and both endpoints visible. Use saved timestamps and relative days for templates.
