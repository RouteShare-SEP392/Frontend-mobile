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

Booking submission preserves the request payload and its `clientRequestId` for a retry of the same draft. If the connection drops while the server is saving a booking, the passenger can retry the same operation and recover its result. The server owns the final capacity check and booking status.

## Live journeys and state recovery

- **Map and location.** The live map uses saved route geometry and validated route progress. Foreground GPS updates support tracking during the journey. The UI keeps the agreed pickup time and the live ETA separate, and boarding state comes from the server.
- **Refresh.** Active screens refresh on focus, app foregrounding, and relevant push events. Recovery is bounded when a request fails, and live tracking ends when the trip terminates or access is revoked.
- **Notifications.** The inbox renders persisted titles and messages. Opening a notification works independently of the mark-read request, and opening its trip or booking is a separate navigation action.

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
