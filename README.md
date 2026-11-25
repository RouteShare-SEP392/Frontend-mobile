# RouteShare Mobile

RouteShare helps drivers share spare seats on trips they already plan to take. The mobile app lets passengers find a ride for part of an existing route and gives drivers tools to publish trips, handle bookings, and run the journey.

## Application architecture

| Responsibility            | Implementation                                                                                            |
| ------------------------- | --------------------------------------------------------------------------------------------------------- |
| App and navigation        | React Native, Expo, TypeScript, and Expo Router for file-based screens and layouts                        |
| API and server state      | Apollo Client for GraphQL queries, mutations, and caching                                                 |
| Local state               | Zustand and React Context for client-side state such as search criteria and session coordination          |
| Maps and location         | MapLibre Native for map rendering, Goong for map and place services, and Expo Location for foreground GPS |
| Session and notifications | Expo SecureStore for native credentials and Expo Notifications for push integration                       |

The app calls the GraphQL API with a bearer token. Navigation passes entity IDs so destination screens can load current, authorized data. Account switches cancel in-flight operations and clear the Apollo cache before the next account uses it.

## From route search to booking

A passenger selects pickup and dropoff points and a seat count. The review screen overlays the passenger's interval on the saved trip geometry and shows the server's booking preview. Reusing that geometry keeps the review consistent with the published itinerary.

## Live journeys and state recovery

- **Map and location.** The live map uses saved route geometry and validated route progress. Foreground GPS updates support tracking during the journey. The UI keeps the agreed pickup time and the live ETA separate, and boarding state comes from the server.
- **Refresh.** Active screens refresh on focus, app foregrounding, and relevant push events. Recovery is bounded when a request fails, and live tracking ends when the trip terminates or access is revoked.
- **Notifications.** The inbox renders persisted titles and messages. Opening a notification works independently of the mark-read request, and opening its trip or booking is a separate navigation action.

## Recovering from an uncertain booking result

| Failure mode                                        | Technique                                                                    |
| --------------------------------------------------- | ---------------------------------------------------------------------------- |
| Repeated taps during submission                     | In-flight submission guard in the booking review hook                        |
| Timeout after the server may have saved the booking | Retry the same payload with the same `clientRequestId`                       |
| Booking rejected or discount changed                | Clear the pending submission and refresh the preview before the next attempt |

## Keeping accounts isolated in Apollo

An account switch can race with a slow response from the previous session. A custom Apollo Link tracks in-flight subscriptions. When the switch starts, it cancels those subscriptions and blocks new operations while the auth provider clears the shared cache. A revision counter ensures that only the latest session transition can reopen the link. This keeps a late response containing private booking data from populating the next user's screen.

[Booking review hook](src/hooks/use-booking-review.ts) · [Apollo session boundary](src/graphql/session-boundary.ts) · [Auth provider](src/context/auth.context.tsx)

## Real-time chat synchronization

The app loads conversation history through GraphQL and listens for changes over WebSocket. The subscription signals when to refresh the conversation. Its initial signal closes the gap between loading history and opening the socket, so a message sent during that interval appears on refresh. The same flow serves booking and recurring-enrollment conversations. [Chat hook](src/hooks/use-booking-chat.ts)

## Map interaction and itinerary reuse

Map pickers change the selected location when the user taps the map or chooses a search result. Camera movement, including GPS following, leaves the selection intact. Shared route markers carry the same meaning across the picker, booking preview, and saved itinerary. In trip history, the app renders persisted route geometry and journey details. Live tracking has its own lifecycle and permissions.

## Foreground journey lifecycle

```mermaid
flowchart LR
  Focus[Screen focus, foreground, or relevant push] --> Refresh[Refresh authorized trip state]
  Refresh -->|Active and authorized| Track[Show saved route and live progress]
  Refresh -->|Transient failure| Retry[Bounded recovery]
  Retry --> Refresh
  Refresh -->|Trip ended or access revoked| Stop[Stop live tracking]
  Track -->|Server verifies boarding| Boarded[Show onboard journey state]
```

The driver and passenger screens use state from the same trip but expose different controls. The passenger sees the booking-bound boarding code and the driver's position while authorized. The driver confirms boarding and alighting for a booking. A nearby vehicle marker alone never changes the passenger's journey state.

## Run on Android

Install the Android SDK and use an emulator or connected device. Copy `.env.example` to `.env`, set `EXPO_PUBLIC_GRAPHQL_ENDPOINT` to an API URL reachable from the device, and configure the Goong map tiles key.

```sh
npm ci
npx expo run:android
```

For subsequent JavaScript and TypeScript changes, start Metro with the installed development build.

```sh
npx expo start --dev-client
```
