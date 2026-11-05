# Shared journey markers

Use one RouteMarker and presentation resolver across native maps, saved itineraries and route summary cards. Driver origin is a green circle; passenger pickup remains a green pin; destination/dropoff is a red pin; rests are amber numbered circles where sequence is known. Preserve blue own-position/vehicle navigation, coordinates, route reuse and authorization. Circle anchors center, pins anchor bottom. No A/B letters or coffee/flag marker glyphs. Scope mobile renderers, including Expo fallback; no backend change or commit/push.

Update endpoint/timeline cards and marker renderers. Verify endpoint/rest semantics and anchors, saved-route/no-Directions and camera/location regressions, TS/lint. Native acceptance remains required.

Verification: four focused suites pass (29 tests), including shared endpoint/rest semantics, pin/circle anchors, saved geometry reuse and native camera behavior. TypeScript passes. Native screenshot/gesture verification remains outstanding. No commit/push.
