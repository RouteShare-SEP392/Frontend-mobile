# RouteShare Mobile

A passenger can miss the nearest pickup and still catch the same car at its next stop. RouteShare shows those choices together, lets the passenger inspect the journey on a map, and keeps the selected pair of meeting points through booking.

Drivers use the same React Native app to publish spare seats, manage recurring trips, approve requests and record boarding and dropoff. The [Backend](https://github.com/RouteShare-SEP392/Backend) owns availability, accepted meeting times, charges and journey transitions.

[Run on Android](#run-on-android) · [Search and maps](#one-trip-several-ways-to-join) · [Booking retries](#when-confirmation-times-out) · [Session isolation](#switching-accounts-safely) · [Tests](#verification)

## Run on Android

Use Node.js 24 to match Mobile CI, npm, the Android SDK and an emulator or USB-connected device. This project includes native map and device modules. Use a development build for the native workflow.

```sh
npm ci
cp .env.example .env
```

Configure the following before building. Keep an existing local environment file if you have one.

| Variable                                                                                                   | Purpose                                                                                                                                                 |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `EXPO_PUBLIC_GRAPHQL_ENDPOINT`                                                                             | Backend GraphQL URL. A typical Android emulator uses `http://10.0.2.2:3000/graphql`. Use a reachable LAN address or HTTPS endpoint on a physical phone. |
| `EXPO_PUBLIC_GOONG_MAPTILES_KEY`                                                                           | Public map tiles. Keep private routing and geocoding credentials on Backend.                                                                            |
| `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_CLIENT_ID` | Google sign-in configuration for the target build.                                                                                                      |

Values prefixed with `EXPO_PUBLIC_` can be read from the distributed application. Check [native configuration](app.config.js) when changing application identity, Google services or native plugins.

```sh
npm run android
```

For subsequent JavaScript changes with the development build installed, use `npx expo start --dev-client`. Rebuild after changing native dependencies. If the phone cannot connect, check the [endpoint resolver](src/config/graphql-endpoint.ts), then open the Backend health URL on the device. Metro connectivity alone does not establish API connectivity.

## Where state lives

| Layer                          | Responsibility                                                 | Example                                                                                                                 |
| ------------------------------ | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Expo Router screens            | Navigation, sheet layout and visible actions                   | [Search results](app/trip-search-results.tsx)                                                                           |
| Feature hooks                  | Coordinate requests and transitions over time                  | [Booking review](src/hooks/use-booking-review.ts)                                                                       |
| Apollo Client                  | Remote data, query lifecycles and session isolation            | [Session boundary](src/graphql/session-boundary.ts)                                                                     |
| React Context and Zustand      | Session coordination and local choices such as search criteria | [Auth provider](src/context/auth.context.tsx)                                                                           |
| Adapters and shared components | Turn API values into reusable display models                   | [Search adapter](src/lib/trip-search-adapter.ts) and [itinerary timeline](src/components/common/itinerary-timeline.tsx) |

A useful ownership test is to ask what survives a screen closing. A bottom sheet's position is local. A confirmed booking must be recoverable from the server. A pending submission whose response was lost requires a stable request identity until its outcome is known.

## One trip, several ways to join

Consider this illustrative option. The passenger wants to leave a residential complex and reach a campus.

| Local time | Event                                |         Duration |
| ---------- | ------------------------------------ | ---------------: |
| 07:28      | Leave for the meeting point          |           21 min |
| 07:49      | Board the driver's car               |           26 min |
| 08:15      | Leave the car and continue to campus |            8 min |
| 08:23      | Reach the requested destination      | **55 min total** |

The time range includes both access legs. Only the middle 26 minutes are spent in the car. A later pickup can still require an earlier start if it takes longer to reach. Displaying the pickup time separately helps the passenger decide whether they can make it.

### From result to route

1. The [results screen](app/trip-search-results.tsx) groups options under a driver trip. Each [option row](src/components/results/trip-option-row.tsx) has its own meeting points, duration, price and availability.
2. Tapping an option changes the map preview. The vertical indicator marks the passage being inspected. The recommendation label describes ranking, so it can remain on a different row.
3. The [option map](src/components/results/option-route-map.tsx) combines the passenger segment with saved trip geometry and available access paths. It checks trip identity and route revision before using route context. A different trip can require a GraphQL read.
4. Opening the segment carries the chosen passage into review. The server validates the current preview before accepting a booking.

**Map cost.** Drawing a stored polyline in MapLibre does not require a fresh Directions call. Loading map tiles, fetching trip detail and asking a routing provider for a new path are separate operations. Reusing geometry reduces routing work while leaving normal tile and API traffic in place.

**Accuracy.** The access time is an estimate. The current Backend derives it from a road route using Goong's bike profile and a walking-speed assumption. A gate or pedestrian-only shortcut can change the actual time. Preserve unavailable estimates rather than replacing them with zero.

## When confirmation times out

The passenger presses the booking button. The server commits, but the network drops before the response arrives. Creating a fresh request immediately could turn one action into two bookings.

```mermaid
sequenceDiagram
  participant P as Passenger
  participant M as Review screen
  participant B as Backend
  P->>M: Accept preview and payment choice
  M->>B: Submit input with clientRequestId
  B->>B: Validate and persist booking
  B--xM: Response lost
  M-->>P: Outcome unknown
  P->>M: Retry
  M->>B: Same request ID and accepted input
  B-->>M: Existing booking
  M-->>P: Open booking detail
```

The [review hook](src/hooks/use-booking-review.ts) guards simultaneous submits and retains retry input. The [pending request helper](src/lib/pending-booking-requests.ts) manages request identity. The accepted input includes the planned pickup time, estimated total, coordinates and leg positions. These distinguish two visits to the same street.

| Outcome                            | Safe UI behavior                                                                                                                      |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Success                            | Navigate to the persisted booking. The manual approval flow may still be pending.                                                     |
| Unknown result                     | Preserve the original input and identity for reconciliation.                                                                          |
| Definitive price or passage change | Refresh the preview and let the passenger review the changed terms.                                                                   |
| Payment review                     | Show the selected method, total and components. Keep an estimate, wallet hold, finalized fare and confirmed receipt visibly distinct. |

A disabled button helps with rapid taps on one device. Backend idempotency also covers a retry that arrives after the original write.

## Switching accounts safely

A slow response from account A can arrive after account B signs in. Clearing a cache without controlling in-flight requests would allow private data to reappear.

The [Apollo session boundary](src/graphql/session-boundary.ts) tracks active subscriptions, cancels them during a switch and gates new operations while the auth provider clears shared state. A revision check prevents an older transition from reopening the boundary prematurely. Native credentials use Expo SecureStore. Resource authorization remains a server responsibility.

### Chat and assistant

[Booking chat](src/hooks/use-booking-chat.ts) reads history through GraphQL. [Update signals](src/features/booking-chat/use-booking-chat-updates.ts) prompt a refresh. The initial signal covers messages created between the history read and subscription setup. Reconciliation avoids treating every socket event as a new visible message.

The [assistant hook](src/hooks/use-ai-assistant.ts) communicates with Backend using the user's session. Publication requires review of a [route preview](src/components/assistant/assistant-publication-preview.tsx). The phone never needs the private interpreter key. See the [AI service](https://github.com/RouteShare-SEP392/AI-assistant) for interpretation and failure handling.

## Publishing a recurring journey

The driver chooses a vehicle, a schedule, a route, a sharing rate and the final publication details. An intermediate stop changes both the itinerary and the meeting policy. With no intermediate stops, new trips support along-route matching. With stops, a passenger chooses an ordered pair from the published points.

The [calendar helper](src/lib/recurring-calendar.ts) computes provisional dates using Vietnam time. For example, if Monday's departure is too close to publish, a Monday-to-Friday selection can show Tuesday through Friday followed by next Monday. The [calendar preview](src/components/publish/recurring-calendar-preview.tsx) helps the driver inspect those actual dates before confirmation.

The server checks eligibility and scheduling conflicts again. If a vehicle becomes unavailable, review the refreshed dates before confirming. A saved template is reusable even when a particular batch cannot be published.

## Planned, active and historical journeys

| Phase              | What the user should see                                    | Source of truth                                                                                                                       |
| ------------------ | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Recurring template | Weekdays, endpoint addresses and scheduled stops            | [Saved template points](src/components/recurring/template-itinerary.tsx)                                                              |
| Active trip        | Current authorized location and actions for the user's role | [Active trip hook](src/hooks/use-active-trip.ts) and [recovery](src/hooks/use-active-trip-retry.ts)                                   |
| Driver history     | Full saved itinerary, passengers and collection details     | [Driver history](src/components/trip-detail/driver-trip-history-detail.tsx)                                                           |
| Passenger history  | Booked interval, actual events and fare breakdown           | [Passenger summary](src/components/booking/booking-history-summary.tsx) and [saved map](src/components/booking/history-route-map.tsx) |

**A one-minute discrepancy.** A trip leaving at 07:30 and arriving at 08:15:34 takes 45 minutes and 34 seconds. A rounded duration of 46 minutes is useful in a summary. Adding it to 07:30 would incorrectly display an 08:16 arrival. Render the saved timestamp as 08:15 instead.

The shared timeline keeps both endpoints visible and initially shows two intermediate stops in templates and history. Expanding affects the rows only. The map retains the saved stops. Passenger history filters the booked interval first. Positive waits show departure separately, and overnight templates use relative day offsets.

**Live location.** Foreground GPS supports navigation and progress. The driver confirms boarding with a booking-bound code. A vehicle passing a pin cannot establish that someone boarded. Distinguish a temporary network failure from a revoked session or ended trip before retrying. Historical views use stored geometry and must not resume tracking.

## Verification

```sh
npm run typecheck
npm run lint
npm test -- --runInBand booking-review-submit history-route-map trip-itinerary-ui template-itinerary use-booking-chat
npm run test:goong-proxy
```

For a native review, use a development environment and consenting test accounts.

- **Small display and large text** — verify the route legend, price and bottom actions remain readable above system navigation.
- **Five-stop journey** — expand one template, check times across midnight and confirm the neighboring card stays collapsed.
- **Two accounts** — switch during a slow history query and check that the next account sees only its own data.
- **Two devices** — verify foreground recovery, boarding and loss of passenger tracking access after dropoff. Component tests alone cannot verify OS permissions, GPS fidelity or push delivery.

[Backend contract](https://github.com/RouteShare-SEP392/Backend/blob/main/src/schema.gql) · [Route matching notes](https://github.com/RouteShare-SEP392/Backend/blob/main/docs/route-matching-report.md) · [License](LICENSE)
