# Passenger Live-Map Markers Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans inline. No subagents; no commit/push without separate authorization.

**Goal:** Distinguish the passenger, booked pickup and approaching vehicle without moving their coordinates.

**Architecture:** Add optional semantic marker variants to the existing native renderer and a small pure active-map presentation helper. Reuse saved geometry and installed icons; keep existing marker callers compatible.

**Tech Stack:** React Native/Expo, MapLibre, TypeScript, existing icon library.

**Spec:** `Frontend-mobile/docs/superpowers/specs/2026-10-25-passenger-live-map-markers-design.md` (workspace-relative).

## Global constraints

- Mobile only; preserve unrelated work and existing branches. No backend, routing-provider calls, dependencies, Web UI or new GPS watchers.
- Blue own-position dot with white border; green pointed pickup, red dropoff, orange rest; white car with dark outline and usable heading. No purple own-position marker.
- Geographic coordinates never shift to avoid overlap. Use centered dots/cars, tip-anchored pins and explicit layering; show an accuracy ring only with usable accuracy data.
- Stale/missing GPS never becomes a car at another marker. Preserve pan/recenter behavior and saved geometry.
- BOARD is not available in slice 1. Keep before-pickup semantics; do not infer boarding from proximity or implement a fake after-boarding transition.

## Review focus

- Coincident pickup/user/vehicle retain three semantic identities and true coordinates (Task 1).
- Stale vehicle samples are omitted while local passenger GPS remains separate (Task 1).
- Existing origin/destination/rest marker callers keep their behavior (Task 2).
- Missing bearing/accuracy must not invent orientation or an accuracy radius (Task 2).
- Repeated GPS refresh must not override a passenger's manual map pan (Task 3).

### Task 1: Semantic markers and shared palette

**Files:** modify `src/theme/colors.ts`, `src/components/map/goong-map.types.ts`; create `src/lib/active-trip-markers.ts`; modify `src/components/active-trip/active-trip-map.tsx`; extend `src/__tests__/active-trip-presentation.test.ts`.

**Interfaces:** optional `variant?: 'pin' | 'user' | 'vehicle'`, `bearing?: number`, `accuracyMeters?: number` on GoongMapMarker; `buildActiveTripMarkers(view: ActiveTripView, localPosition: ActivePosition | null, now: number): GoongMapMarker[]`. Reuse currentVehiclePosition and groupMilestones.

- [ ] Write regressions asserting that coincident local user, fixed pickup and fresh car retain distinct IDs/variants and unchanged coordinates; stale car is omitted, never substituted by local GPS. Observe failures before implementing.
- [ ] Add shared semantic palette constants and typed optional variants. Produce a blue user variant, pointed stop variants and a dedicated fresh vehicle variant; preserve finite bearing/accuracy only.
- [ ] Replace hardcoded marker assembly in ActiveTripMap with the helper and run the focused test file. Do not add tests solely asserting color literals.

### Task 2: Native shape, anchor and overlap rendering

**Files:** modify `src/components/map/android-route-marker.tsx`, `src/components/map/goong-maplibre-map.native.tsx`; extend `src/__tests__/android-map-markers.test.tsx`. Adapt the existing iOS native wrapper only if needed to forward common props; no Web work.

**Interfaces:** extend native marker props with optional semantic variant/bearing; existing role/label/icon props remain supported. Map-level anchor resolution uses bottom for pin tips and center for user/vehicle variants. Existing callers without variant keep their current anchors.

- [ ] Add regression assertions for legacy markers and semantic user/vehicle accessible identity, including absent bearing/accuracy; observe failures for new behavior.
- [ ] Render user as blue/white dot and vehicle with the installed car icon, white background and dark outline. Rotate only the vehicle with valid bearing; account for current map bearing so heading stays correct when the camera rotates.
- [ ] Keep pin tips attached to their saved coordinate. Layer the user dot, pickup pin and vehicle deliberately so nearby roles remain recognizable; do not apply geographic offsets. Use a map-space accuracy ring with radius in metres only if usable data exists, never a pixel circle claiming GPS accuracy.
- [ ] Run focused native marker/presentation tests and inspect on the available native development build. Report unperformed Android/iOS visual checks explicitly.

### Task 3: Before-pickup framing and verification

**Files:** modify `src/components/active-trip/active-trip-map.tsx`, and `src/components/map/goong-map.types.ts` / native camera handling only if existing fitPoints cannot express the required framing. Add focused interaction regression in `src/__tests__/active-trip-map.test.tsx`.

**Interfaces:** initial and explicit recenter viewport includes the usable vehicle and saved pickup; without vehicle, frame saved pickup/local GPS without fabricating a car. Reuse existing camera/fitting utilities and panel padding.

- [ ] Add a regression for initial/recenter framing of car plus pickup and for manual panning surviving subsequent GPS refresh. Observe failure before implementing.
- [ ] Integrate framing with the current follow/recenter control; preserve route geometry and keep the pickup fixed even when passenger GPS moves. Do not change the shared renderer's default camera behavior for other screens.
- [ ] Run the three relevant test files, mobile typecheck and lint for touched files. Broaden only if failures or shared-renderer changes reveal affected regressions. No full suite for a palette edit.
- [ ] Update master context implementation status accurately, noting BOARD transition remains deferred. Present changes and native acceptance limitations for review; no automatic commit/push.

## Verification commands

From Frontend-mobile: `node node_modules/jest/bin/jest.js --runInBand --runTestsByPath src/__tests__/active-trip-presentation.test.ts src/__tests__/android-map-markers.test.tsx src/__tests__/active-trip-map.test.tsx --cacheDirectory=<writable workspace cache>`; expected focused suites PASS. Run `npm run typecheck` and local ESLint for touched files once after functional edits.

## Self-review and handoff

All current-scope spec requirements map to Tasks 1–3; future BOARD behavior is explicitly excluded until server state exists. No tests of literal copy/colors, no unrelated refactoring. Execute inline after the user reviews this plan.

## Execution result — 2026-10-25

Implemented inline without commits/push or backend changes. Focused marker/presentation/manual-pan regressions: 3 suites, 10 tests passed. Mobile typecheck passed. Native Android/iOS appearance, collision layering and heading have not been inspected on a device; this remains the acceptance limitation. No fake BOARD transition was introduced.

Implementation detail: native camera requests support explicit bounds for passenger pickup/vehicle framing, preserving existing camera defaults for other screens. The accuracy ring uses geographic metres rather than a screen-space approximation.
