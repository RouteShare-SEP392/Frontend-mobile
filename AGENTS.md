# RouteShare Frontend-Mobile - Agent Rules

## Scope and source of truth

- Keep AGENTS.md and master-context prose in English; keep agent instructions concise and preserve exact Vietnamese product strings as quoted examples. Store detailed business rules, formulas, UI flows, feature status, and examples in ROUTESHARE_MASTER_CONTEXT.md or existing design documents; do not append a feature diary here.
- Before architecture, database, API, business logic, or implementation decisions, consult the relevant sections of [ROUTESHARE_MASTER_CONTEXT.md](./ROUTESHARE_MASTER_CONTEXT.md). Confirm business changes with the user and update the master context immediately.
- Persist confirmed durable constraints in the workspace/root and affected repository AGENTS.md and master context, including Backend when applicable. Keep instruction summaries brief; do not duplicate full specifications.
- RouteShare shares costs on existing private trips with spare seats. Passengers pay only for their traveled segments; the platform fee is deducted from driver settlement.
- The driver-entered rate is the total passenger share per km, excluding the driver's own cost. Divide each segment's shared cost among actual passengers, excluding the driver and absent passengers. Empty segments incur no passenger charge.

## Working agreement

- Work inline; do not spawn subagents for normal interactive tasks. Read only the files and context relevant to the request.
- Use YAGNI, DRY, and KISS. Explain meaningful benefits, costs, alternatives, and delivery risks; consider the March 2027 deadline and the 4-5 person team.
- Preserve unrelated work. Use feat/* branches for planned features and Conventional Commits; split changes by verifiable feature and explain dependencies/merge order.
- Prepare and test changes for user review. Design/plan approval does not authorize commits. Commit, push, merge, amend, or squash only when explicitly authorized for that work.
- The user runs FE/BE. Stop only servers/watchers started by the agent when no longer needed; verify ownership before stopping a process.
- Run focused checks. Do not run suites against remote Azure PostgreSQL for small changes. Test matching, cost allocation, state transitions, and authorization before claiming completion; use broader checks for major workflows or production changes.
- Review security/state flaws, concurrency, performance, and maintainability. Report actionable findings as Critical/Important/Minor with precise file/line, impact, and remedy; also identify sound patterns.
- If .codegraph/ exists, use CodeGraph before text search to locate/understand code. Otherwise skip it; do not index automatically.

## Frontend implementation

- Use strict TypeScript, function components/hooks, explicit props, and @/ imports. Avoid any; keep one primary component per file, roughly 150-200 lines, and extract business logic into hooks/pure helpers.
- Respect the lockfile's Expo/React Native versions and versioned official docs. Do not upgrade mid-sprint without team approval.
- Keep app/ for Expo Router screens/layouts. Do not add manual navigation containers/stacks; use typed params and pass entity IDs rather than entire server objects.
- Apollo owns GraphQL server data/cache/loading/errors. Zustand/Context holds local client state only; do not duplicate server caches or introduce ad-hoc REST clients.
- Native NestJS/Passport JWT authentication replaces Clerk. Inject Bearer tokens through Apollo and use expo-secure-store on native, never AsyncStorage. Keep configuration/secrets out of git; type API responses and validate boundaries where needed.
- Prefer StyleSheet/NativeWind and existing theme tokens. Use stable IDs, virtualized lists for long collections, stable list callbacks, and cached/resized network images. Memoize for measurable benefit rather than everywhere.
- Use react-hook-form/zod for forms where applicable and preserve validated existing drafts. Keep root/stack error boundaries and crash reporting; never log PII, GPS coordinates, or tokens.
- All product text/errors are Vietnamese; mask raw backend/third-party errors. Passwords require at least 8 characters without arbitrary complexity. Follow the master context's Profile and KYC media security rules.
- Provide accessibility roles/labels, at least 44x44 touch targets, safe-area handling, and keyboard avoidance.
- Preserve Husky/lint-staged checks. Run lint, typecheck, and focused Jest/React Native Testing Library tests; validate important native interactions on Android and report when device testing was not performed.

## Maps and location

- Use Goong in search/publishing, without silent provider fallback. EXPO_PUBLIC_GOONG_MAPTILES_KEY is client-side; GOONG_API_KEY stays on BE. Map/network failures need Vietnamese feedback and retry.
- Keep map rendering separate from form/list state. Reuse computed routes; price/panel/time edits must not trigger Directions. Endpoint changes invalidate confirmation and stale responses; keep the draft for correction.
- Android search requests foreground location on entry; other flows use the location button. Denial permits manual picking. Update location while the map is active, stop offscreen/background, and never track in the background.
- The location button follows the user; manual panning stops camera following while GPS keeps updating. GPS must not replace trip endpoints or repeatedly call routing/reverse geocoding.
- Use compact anchored green A/red B pins, numbered rest stops, and a separate blue user dot. Keep map controls clear of content.
- Shared map panels use 14%/50%/90%, initially 50%; update camera padding after settling without remounting the map. Android picker uses a hardware-accelerated Modal without competing entry animations; test repeated open/cancel and back navigation.

## Configuration and itinerary display

- Publishing/search allow today plus the next seven Vietnam calendar days (through today + 7); future recurring generation covers tomorrow through today + 7 on selected weekdays. See the master context.
- Use typed GraphQL settings, never database keys in FE. BE owns defaults/validation; do not silently replace configuration errors with defaults.
- Confirm the original route before adding rest stops. Show BE's allowed corridor, live pin feedback, and a visible confirmation action; BE remains authoritative. Consult the master context for the five-step wizard and configured limits.
- Preserve chosen stop departures. Route/ETA changes that invalidate them must block publishing and request correction; do not silently change appointments or add itinerary content after publication.
- Display the saved route and ordered rest schedule in trip details/search. Passenger segment ETA must include the applicable rests exactly once. Do not claim booking/settlement is implemented just because itinerary display works.
- Rest stops do not limit pickup/dropoff or automatic approval; drivers remain responsible for safe/legal stopping. Home's Publish action uses cached Me/driver approval to open publishing or driver profile; BE still enforces eligibility.
