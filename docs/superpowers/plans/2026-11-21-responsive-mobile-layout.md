# Responsive Mobile Layout Implementation Plan

**Goal:** Keep trip, booking, payment and recurring enrollment information readable and actionable across supported phone sizes and system font settings.

**Architecture:** Use flexible React Native layouts, existing theme tokens and shared UI components. Apply local content-driven wrapping before introducing width-specific variants. Keep location eligibility and fare rendering independent of the layout changes.

**Scope:** Start with the reported APK screens, then audit all production routes. Implement inline. Commit or push only when explicitly authorized.

## 1. Shared layout and acceptance baseline

- [ ] Inventory production screens, including headers, cards, badges, bottom tabs, footers, sheets and map overlays. Record narrow-width failures before editing each flow.
- [ ] Use available content width and system font scale for horizontal-to-vertical layout changes. Preserve readable text, accessible touch targets and safe-area spacing. Check that sheets remain scrollable with the keyboard open.
- [ ] Verify at 320, 360, 390 and 430 dp, with default and enlarged text, both Android navigation modes, and iOS safe areas where available.

## 2. Search, booking review and trip history

- [ ] In `trip-result-card.tsx`, let date, pickup/dropoff times, vehicle, badges and fare wrap by semantic group. Keep price, seats and actions readable.
- [ ] In `booking-journey-timeline.tsx`, add a top-right information toggle. Omit the empty rest-stop row and show rest-duration copy only when applicable.
- [ ] In `booking-driver-card.tsx`, group name and rating, review and completed-trip counts, and model and plate. Keep a three-line target at default sizes and allow deliberate wrapping for larger text.
- [ ] In `booking-history-row.tsx`, reserve room for the complete cancellation label or move it to a separate row. Check mixed roles, recurring tags and long locations.

## 3. Recurring enrollment

- [ ] In `app/recurring-enrollment.tsx` and `driver-enrollment-list.tsx`, use a compact passenger timeline with hollow markers and a continuous line, matching the supplied reference. Keep timestamps close to the markers, put the estimated label under the applicable time, and omit unavailable times. Keep actionable enrollment statuses visible and separate from the driver's name. Label the driver's departure as estimated.
- [ ] In `enrollment-manage-section.tsx` and `recurring-enrollment-form.tsx`, inset management actions and add custom 2D calendar and ringing-bell icons. Mark the selected mode using a stronger blue border and a trailing check on the existing surface.
- [ ] In `request-recurring-enrollment.tsx` and the form, remove duplicate driver-departure summary, distribute offered weekday chips evenly with wrapping and no checks, and show a clock beside the read-only pickup estimate. Stack pickup and rate fields when needed. Preserve explicit consent, saved scope and existing request behavior.

## 4. Foreground location and historical payments

- [ ] Reuse the existing foreground location helper for maps that offer user location. On focus, check permission and GPS. When both are available, show no prompt. Otherwise show a contextual hint. Open the OS permission dialog or settings only after a user action. Recheck after returning from settings. Keep historical maps and saved geometry usable without location and preserve current tracking constraints.
- [ ] In `booking-fare-details.tsx`, trace the historical booking discount snapshot through the GraphQL response. Show pre-discount amount, percentage and discount value when persisted and applicable, and preserve the finalized payable amount. Check zero, missing and legacy data separately. Add backend projection only if the persisted data is unavailable to the authorized detail query.

## 5. Regression and APK acceptance

- [ ] Run focused tests for permission states, discount rendering, cancellation and enrollment behavior, plus frontend lint and typecheck. Run backend checks if an API projection changes.
- [ ] Repeat the screen inventory after implementation. Verify long Vietnamese labels, wide amounts, one and seven weekday options, keyboard behavior, and location disabled, denied and enabled.
- [ ] Validate a release APK on a physical Samsung with three-button navigation. Confirm no lost text, inaccessible actions, clipped sheets or repeated location prompts when GPS and permission are already available. Record the actual devices and settings tested and any remaining gaps.
