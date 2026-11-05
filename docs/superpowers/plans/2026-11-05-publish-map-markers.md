# Publishing map marker consistency

Use the shared RouteMarker in the native publishing preview: green origin circle, red destination pin and numbered amber rests. Opt in from PublishRoutePreview; preserve all other marker styles, saved geometry and coordinates. Origin/rest anchor at center; destination pin at bottom. Verify marker propagation/no new Directions, native camera regression, TypeScript and lint. No commit/push.

Verification: two focused suites pass (20 tests), including saved-route/no-Directions behavior, marker-coordinate preservation and native camera behavior. Native screenshot verification remains required.
