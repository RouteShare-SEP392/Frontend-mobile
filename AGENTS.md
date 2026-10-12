# RouteShare Frontend-Mobile — AI Agent Rules & Coding Standards

This workspace belongs to the **RouteShare** mobile frontend (React Native / Expo).
All AI agents working in this repository MUST strictly follow these rules.

## 1. Master Context Reference

- **Primary Source of Truth**: Before making any architectural, business-logic, or implementation decisions, consult [ROUTESHARE_MASTER_CONTEXT.md](./ROUTESHARE_MASTER_CONTEXT.md).
- **Living Document**: If the user modifies business rules, workflows, or architecture, update `ROUTESHARE_MASTER_CONTEXT.md` accordingly.
- **Core Identity**: RouteShare is a **cost-sharing carpooling platform** for existing private trips, NOT a ride-hailing/taxi service.

## 2. Expo & React Native Version Lock

> **Expo HAS CHANGED** — Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

- Lock React Native / Expo SDK version per lockfile. Nobody runs `expo upgrade` mid-sprint without team approval.

## 3. Language & Tooling — Mandatory

- **TypeScript `strict: true`** from the first commit. No `.jsx`/`.js` files "to convert later".
- **ESLint** (`@react-native`, `eslint-plugin-react-hooks`) + **Prettier**, enforced via **Husky + lint-staged** at pre-commit. No PR merges if lint fails.
- **Absolute imports** via `babel-plugin-module-resolver` (`@/features/...` instead of `../../../..`).

## 4. Component Standards

- **Function components + hooks only**. No class components.
- **1 component / 1 file**, filename = component name, PascalCase (`TripCard.tsx`).
- **Separate UI from logic**: component only renders; all logic (fetch, computation, side-effects) goes into a custom hook (`useTripCard.ts`) or feature hook. Testing hooks is much easier than testing components.
- Props always have an explicit `interface Props { ... }`. Never use `any`.
- **~150–200 lines max per component** — split if larger.
- **No inline function/object literals in list items** (`onPress={() => doX(item)}` in `renderItem` of FlatList) — causes unnecessary re-renders. Use `useCallback` or a child component that receives `item` as a prop.

## 5. State Management — 3 Distinct Layers

| State Type | Tool | Example |
|-----------|------|---------|
| Local screen state | `useState` / `useReducer` | Form inputs for origin/destination, modal open flags |
| Global client state (rarely changes) | Zustand | Trip search filter draft (`useTripSearchStore`), local UI preferences |
| Server state (API data) | Apollo Client (GraphQL) | User profile, trip lists, bookings, messages |

**Critical rule**: Do NOT put server data into Context/Redux/Zustand and manually manage loading/error/cache. Let Apollo Client (`useQuery`, `useMutation`) manage cache normalization via `InMemoryCache`, automated refetching, and optimistic updates. Zustand/Context ONLY holds pure local UI state.

## 6. Styling

- **`StyleSheet.create({...})`** at the bottom of the file — no inline style objects in JSX (RN optimizes StyleSheet by sending IDs over the bridge instead of objects on every render).
- **NativeWind (TailwindCSS)** is also used — follow the configured `tailwind.config.js` tokens.
- **Design tokens** centralized in theme/tokens: brand colors (`#0F9D76` green, `#EE7A22` orange, `#101B17` text, `#8A9993` secondary), 8px grid (spacing multiples of 4: 4/8/12/16/24/32).
- **No hardcoded colors/spacing** in components — always use tokens (`theme.colors.primary`, `theme.spacing.md`).
- Support **Dark Mode** via theme context from the start if planned.

## 7. Navigation (Expo Router v57 — File-Based Only)

- **Expo Router v57 is the SOLE navigation standard**: The `app/` directory maps directly to screens and layouts.
- **Strict Prohibition**: NEVER create or configure manual React Navigation stacks (e.g. `createNativeStackNavigator`, `NavigationContainer`) outside the `app/` directory. All navigators must be defined via Expo Router file conventions (`_layout.tsx`, `(auth)`, `(tabs)`).
- Separate `(auth)` route group from `(tabs)` main stack.
- Type-safe route params — declare types for each screen's params.
- **Do NOT pass complex objects** (full trip) via route params — pass only `id`, let the destination screen fetch the fresh entity via Apollo Client GraphQL query (avoids stale/mismatched data).

## 8. API Layer & Security (100% GraphQL via Apollo Client)

- **GraphQL via Apollo Client is the SOLE backend communication protocol**: The RouteShare backend is a NestJS GraphQL server (`schema.gql`).
- **Strict Prohibition**: NEVER install or use `axios`, `fetch`, or RESTful HTTP client wrappers to call custom endpoints. All data queries, mutations, and subscriptions MUST be executed through `@apollo/client` hooks (`useQuery`, `useMutation`).
- **Authentication**: All GraphQL operations are authenticated via **Clerk Session Bearer Tokens** injected automatically by the Apollo Client auth link (`ApolloProviderWithClerk`).
- **Never store tokens in AsyncStorage** — use `expo-secure-store` (AsyncStorage is unencrypted, readable on rooted/jailbroken devices).
- Environment variables (`GRAPHQL_ENDPOINT`, `Clerk keys`) via `.env` + Expo config (`src/config/env.ts`) — never commit secrets to git.
- Type API responses from backend GraphQL schema, validate at API boundary with `zod` where necessary.

## 9. Lists & Performance

- Always use **`FlatList` / `SectionList`** for lists (trip history, messages, search results) — never `.map()` inside `ScrollView` (will jank/crash on long lists).
- `keyExtractor` always uses real `id`, never array `index`.
- Images: **`expo-image`** or `react-native-fast-image` (cache + resize), not plain `Image` for network images.
- `useMemo`/`useCallback` only when there's a measurable reason (list re-render, heavy computation) — don't wrap everything.

## 10. Maps & Location (Carpooling-Specific)

- Request location permission via `react-native-permissions`, always show an explanation screen BEFORE the system popup (higher acceptance rate).
- **Separate `MapView` component from route/marker logic** — map renders are expensive, avoid re-rendering map when unrelated state (price, filter) changes.
- Real-time location (driver moving) via **WebSocket/Firebase Realtime**, not REST polling — saves battery and data.

## 11. Forms & Validation

- **`react-hook-form` + `zod` resolver** for all forms (sign-up, create trip, booking). No manual `useState` per field — hard to maintain and easy to miss validation, especially for multi-step forms (6-step CreateTrip wizard is a prime example).

## 12. Testing

- **Jest + `@testing-library/react-native`** for unit/component tests — prioritize testing hook logic (price calculation, route matching) and business components (no need to test 100% of pure UI).
- **Detox or Maestro** for E2E flows: login → search trip → book, publish trip → approve booking.
- CI runs **lint + typecheck + unit tests** on every PR before merge.

## 13. Error Handling & Observability

- **`ErrorBoundary`** at root + per stack navigator (one screen crash shouldn't take down the whole app).
- Integrate **Sentry** (or equivalent) for real crash capture from day one.
- **Never log sensitive data** (phone numbers, ID cards, tokens) to console/log services.

## 14. UI Localization Invariant

- **100% of UI strings** (labels, placeholders, error messages) MUST be in **Vietnamese**.
- Raw English errors from Apollo, PostgreSQL, or external services MUST pass through a translation layer to present clear, polite, actionable Vietnamese messages.
- For Google OAuth accounts without passwords attempting password login: `"Email này đã được đăng ký bằng tài khoản Google. Vui lòng nhấn nút 'Tiếp tục với Google' ở trên để đăng nhập."`

## 15. Accessibility & Mobile UX

- All tappable elements: `accessibilityRole`, `accessibilityLabel`.
- Minimum touch target: **44×44pt** (small icon buttons need `hitSlop`).
- `KeyboardAvoidingView` + `SafeAreaView` / `react-native-safe-area-context` for all screens with input/notch.

## 16. Git & Workflow

- **Conventional Commits**: `feat:`, `fix:`, `chore:`...
- Branch by feature: `feature/ten-tinh-nang`. Small PRs (under ~400 lines diff), mandatory review before merge.

## 17. Folder Structure Convention

```
app/    — Route screens only (managed by Expo Router)
src/    — Shared logic, NOT screens. Imported via @/ alias.
```

| Folder | Contains |
|--------|----------|
| `src/hooks/` | State + event handlers (`onPress`, `useEffect`) for one or many screens |
| `src/components/` | Reusable JSX (icons, buttons, inputs) |
| `src/graphql/` | Everything API-related (Apollo client, mutations, queries) |
| `src/lib/` | Pure functions, not React (error translation, token caching) |
| `src/stores/` | Global state that lives across the app (Zustand) |
| `src/config/` | Environment variable readers / config |
| `src/types/` | Shared TypeScript type definitions / enums |

## 18. Password Policy

- Minimum 8 characters (`minLength >= 8`).
- Do NOT enforce arbitrary complexity (no mandatory uppercase, lowercase, numbers, or special characters). Any 8+ character string is valid.

## 19. Native Authentication & Security (NO Clerk Dependency)

- Identity authentication via **Native NestJS + Passport JWT + Redis** (Email/Password, Google OAuth 2.0 ID Token verification, SMS OTP SpeedSMS.vn).
- Sessions are stored locally via `expo-secure-store` (Native) / `localStorage` (Web) and injected via Apollo Client Bearer authorization link.
- Azure PostgreSQL Flexible Server is the single source of truth for all user entities.
- Zero dependency on third-party auth services (Clerk, Supabase Auth, Firebase Auth).

## Profile and KYC media security — 08/10/2026
- User-submitted media must resolve to this application's storage account/container, authenticated owner's uploads namespace, and exact purpose. Persist canonical blob keys; never persist newly submitted SAS URLs or sign arbitrary client URLs.
- KYC collections, document numbers, and read URLs are restricted to the document owner or verified ADMIN. Read SAS lifetime is 15 minutes; existing long-lived tokens require a separate Azure revocation operation and are not revoked by a code change.
- Profile updates whitelist fullName/avatarUrl/bio/dateOfBirth/gender. fullName cannot be null or blank; dateOfBirth is a real YYYY-MM-DD date no later than today in Vietnam. Omitted values are unchanged; null clears only nullable fields. Verified phone and Google avatar synchronization use dedicated internal methods.
- GraphQL does not default trip luggage globally: service defaults MOTORBIKE to SMALL and cars to MEDIUM; explicit MEDIUM/LARGE is rejected for MOTORBIKE.
- Driver reset is a dev/test-only, explicit-target maintenance operation: preview by default, one transaction for apply, rollback on any error, refuse accounts with trip/violation history rather than erase accountability.

## Shared Goong maps and location UX — 10/10/2026
- Android dev client and web use Goong for trip search and publishing, including route preview and map picker; no silent Mapbox/Google provider fallback in these flows.
- Publishing step 2 shares search's address editing/suggestions and confirmed map picking; publishing draft and search filters remain separate.
- Full-screen Goong preview/picker use draggable information panels at 14%/50%/90% (default 50%); camera padding follows settled panel height without remounting the map.
- Android search requests foreground GPS on entry; other flows request on the current-location button. Denial permits manual picking; no background tracking.
- Client map tiles key is EXPO_PUBLIC_GOONG_MAPTILES_KEY, server Places/Direction key is GOONG_API_KEY; never expose the server key. Missing map configuration/network failures show Vietnamese messages and retry.
- Reuse computed publishing route; panel/price changes do not request routing. Changing an endpoint invalidates preview and stale responses. Existing fares, authorization, trip creation and DB schema remain unchanged.
- Android Goong picker: use a hardware-accelerated native Modal without competing entry animations; mount the shared bottom sheet at its initial snap point without animation. At 90% expansion hide the floating header and reduce top camera padding to keep the remaining map strip clear. Verify repeated picker opening/cancellation and step 4/back on the emulator.
## Feature branch rollout — 11/10/2026
- Implement planned features on feat/* branches, split commits by verifiable changes, and document dependencies/merge order. Keep unrelated dirty-workspace edits separate; prepare Goong stages for incremental merging into main rather than automatically merging them.

## Android map location UX — 11/10/2026
- Android: A xanh lá là điểm đón/xuất phát, B đỏ là điểm đến; dùng ghim nhỏ chỉ có A/B, mũi ghim neo đúng tọa độ, không kèm chú thích hiển thị; vị trí user là chấm xanh dương riêng. Không đổi luồng web/iOS.
- Mở tìm chuyến xin quyền GPS; từ chối vẫn chọn điểm thủ công. Vị trí cập nhật foreground khi màn hình bản đồ mở, dừng khi rời màn hình/app xuống nền; không theo dõi nền.
- Bấm định vị để camera bám user; kéo bản đồ ngừng bám nhưng vị trí vẫn cập nhật. GPS không tự thay điểm đón/đến hoặc gọi lại routing/reverse geocode liên tục.

## Yêu cầu điểm dừng và lịch trình — 11/10/2026 (đang thiết kế)
- Đã chốt chế độ duyệt: tài xế bật tự động duyệt thì mọi booking đáp ứng điều kiện tuyến, thời gian, ghế và các điều kiện đặt chỗ được duyệt tự động, kể cả điểm đón/trả khách tự chọn dọc tuyến. Tài xế chịu trách nhiệm khả năng dừng đón/trả; không thêm bước duyệt địa điểm riêng hoặc giới hạn tự động duyệt vào mốc tài xế đã đăng. Chế độ thủ công: tài xế xem trước booking và duyệt/từ chối.
- Điểm dừng tài xế lên lịch chỉ là nơi ghé/nghỉ tùy chọn; không phải danh sách điểm đón/trả bắt buộc, không quyết định chế độ duyệt booking. Việc dừng vẫn phải được phản ánh trong giờ xe dự kiến đi qua các vị trí phía sau và giờ kết thúc chuyến.

- Điểm dừng tài xế thêm là mốc lịch trình tùy chọn, không giới hạn toàn bộ nơi đón/trả khách. Yêu cầu sản phẩm cho phép hành khách chọn vị trí dọc tuyến có thể dừng hợp lệ; không mặc nhiên coi mọi tọa độ trên polyline là nơi dừng hợp lệ. Thiết kế kỹ thuật ghép chuyến, giữ ghế và chia chi phí dọc tuyến chưa hoàn tất; hiện code vẫn ghép theo các trip_stops.
- Hệ thống tính giờ đến dự kiến từng điểm dừng. Tài xế chọn giờ rời điểm dừng, không nhập số phút dừng; giờ rời không trước giờ đến và không sau giờ đến quá giới hạn system config, mặc định 30 phút mỗi điểm. Giá trị 30 phút này không phải buffer chống trùng lịch.
- Đã duyệt thiết kế đợt A: tối đa 5 điểm nghỉ; maxStopWaitMinutes là số nguyên 1..1440, mặc định 30. Giữ giờ rời đã chọn khi còn hợp lệ; nếu tuyến/ETA thay đổi làm giờ rời sai thì chặn đăng và yêu cầu chọn lại, không tự đổi giờ hẹn. Admin đổi giới hạn không tự sửa chuyến đã đăng. Đợt B matching/booking dọc tuyến cần thiết kế kỹ thuật riêng; đợt A đã triển khai trên nhánh feat/trip-waypoints-schedule, chưa merge; đợt B chưa triển khai.
- Làm rõ đã thống nhất: hệ thống kiểm tra sự phù hợp tuyến/chiều đi và tính thời gian, ghế, giá; không tự xác nhận tính hợp pháp của nơi dừng. Tài xế chịu trách nhiệm xác nhận nơi đón/trả an toàn, hợp lệ và trao đổi vị trí thay thế khi cần. Giới hạn giờ rời áp dụng mốc dừng tài xế lên lịch, không tự áp dụng mọi lần đón/trả khách. trip_route_legs lưu metadata di chuyển để tính tuyến/lịch; không thay booking_segments hoặc trạng thái giữ ghế.


## Chọn điểm nghỉ theo tuyến — 12/10/2026
- Xác nhận tuyến gốc A–B và giờ xuất phát trước khi thêm tối đa 5 điểm nghỉ. Tất cả điểm đo tới tuyến gốc, mặc định 1000 m, cấu hình BE 100–5000 m. Map vẽ corridor BE cấp và phản hồi màu/khoảng cách ngay; BE kiểm tra lại.
- Tuyến thực đi qua điểm nghỉ dùng tính ETA; chọn giờ rời ở bước điểm nghỉ, giới hạn nghỉ mặc định 30 phút. Giữ giờ đã chọn và báo lỗi khi không còn hợp lệ. Sau tạo thành công không bổ sung lịch trình. Gợi ý tự động/AI và booking để sau.
- Baseline JWT-owner, một draft active/user, TTL24h. Đổi A/B/hết hạn phải xác nhận lại; giữ draft. Không gọi routing/SQL theo pan, giá hoặc giờ. Cập nhật policy khi mở picker và mỗi30s khi foreground.
- Đợt này chưa commit; chỉ commit sau người dùng review và cho phép rõ ràng. Không tự push/merge/migrate Azure; tắt server/Metro agent tạo khi xong, giữ tiến trình user.


## UI đăng chuyến 5 bước — đã duyệt 12/10/2026
- Luồng FE: 1 xe/ghế/hành lý; 2 A/B và ngày/giờ; 3 xem và xác nhận tuyến gốc trước khi thêm điểm nghỉ, chọn vị trí và giờ rời; 4 xem tuyến thực qua điểm nghỉ, lịch đầy đủ và nhập đơn giá trong range system config; 5 chế độ duyệt booking, ghi chú, tóm tắt và đăng. Điểm nghỉ tùy chọn, không tự đăng ở bước 4.
- Thanh tiến độ 5 bước có trên mọi bước. A xanh/B đỏ thống nhất ô địa chỉ và map; điều khiển map bằng icon sát phía trên dưới header. Mỗi bước một CTA chính, quay lại bằng mũi tên. Picker phải thấy thông tin, tọa độ ghim nhỏ mờ cập nhật và xác nhận; ngoài vùng báo rõ, chặn xác nhận.
- Chỉ commit/push sau người dùng review và yêu cầu rõ ràng.
