# RouteShare Frontend-Mobile — Claude Instructions

Please refer to and strictly adhere to [AGENTS.md](./AGENTS.md) and [ROUTESHARE_MASTER_CONTEXT.md](./ROUTESHARE_MASTER_CONTEXT.md).

Key Directives:
1. Always consult `ROUTESHARE_MASTER_CONTEXT.md` before making architectural, business-logic, or implementation decisions.
2. Whenever the user requests a change or refinement to business logic, workflows, or architecture, update `ROUTESHARE_MASTER_CONTEXT.md` accordingly.
3. RouteShare is a cost-sharing carpooling platform for existing private trips, NOT a ride-hailing/taxi platform.
4. This is a React Native / Expo (SDK 57) project using Expo Router, NativeWind, Apollo Client, and Native JWT Authentication (NO Clerk dependency).
5. All UI text must be in Vietnamese. Raw English errors from third-party services must be translated.
