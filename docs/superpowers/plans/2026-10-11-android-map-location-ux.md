# Android Map Location UX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement task-by-task inline. No subagents, per repository instructions. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Phân biệt điểm đón/đến và hiển thị GPS realtime foreground cho người dùng Android trên bản đồ tìm/đăng chuyến.

**Architecture:** Giữ Goong + MapLibre native hiện có. Một owner GPS ở màn hình đang focus cung cấp tọa độ cho bản đồ thường, fullscreen và picker; không tạo watcher trong từng map. Marker điểm đi/đến và user location là các lớp riêng; camera follow có trạng thái độc lập với draft lựa chọn địa điểm.

**Tech Stack:** Expo SDK 57, expo-location, React Native, @maplibre/maplibre-react-native, Jest/testing-library hiện có; không dependency mới.

**Design approved in chat:** Android only. A xanh lá + nhãn Điểm đón/Xuất phát; B đỏ + Điểm đến; user chấm xanh dương/viền trắng. Xin quyền khi mở tìm chuyến; từ chối vẫn chọn thủ công. GPS realtime chỉ khi màn hình bản đồ đang mở và app foreground. Bấm định vị bắt đầu camera follow; pan/zoom do user ngừng follow nhưng dot tiếp tục cập nhật. Không tự đổi origin/destination; không background tracking hoặc turn-by-turn directions. Đây là bounded improvement vào map/GPS hiện có; design trong chat đã được duyệt, không cần spec kiến trúc riêng.

## Global Constraints
- Android dev build là mục tiêu; không triển khai hoặc đổi hành vi web/iOS, không dùng Google/Mapbox fallback. Expo Go hiện chỉ có thông báo dùng development build, giữ nguyên.
- Không gửi/log GPS, không ghi GPS vào backend/persistent storage, không tạo route/reverse-geocode request mỗi lần GPS cập nhật.
- Permissions denied/services disabled/timeout hiển thị tiếng Việt + thử lại; không fake vị trí tại tọa độ demo.
- Theo dõi khi focus + AppState active + permission granted + bản đồ cần vị trí. Search tự xin quyền một lần khi vào; publish chỉ hỏi khi bấm định vị, hoặc dùng quyền đã cấp nếu map đang mở. Nếu permission đã bị từ chối không bật prompt lặp khi re-render/refocus; nút thử lại xử lý canAskAgain/Settings rõ ràng.
- Không sửa giá, auth, route matching, DB schema, web UI. Giữ fit padding/bottom sheet 14/50/90%, không remount map theo GPS.
- feat/android-map-location-ux; commit theo task; giữ app/(tabs)/_layout.tsx và files untracked hiện có ngoài commit.

## Review Focus
1. GPS subscription resolve sau blur/unmount hoặc app background: remove ngay, không setState muộn (Task 1).
2. Preview và picker mở đồng thời tạo double watcher/camera tranh chấp: một owner, follow state riêng map đang hoạt động (Task 2–3).
3. Programmatic camera event bị hiểu nhầm là pan: chỉ user gesture ngừng follow (Task 2).
4. GPS đổi liên tục gây gọi Goong routing/reverse liên tục hoặc đổi điểm chọn: tách GPS khỏi route draft (Task 3).
5. Địa điểm user gần/đè lên A/B hoặc panel che marker: stable IDs, styling distinct, dot không đẩy route auto-fit ra xa (Task 2,4).

## Task 1 — Foreground GPS owner
**Create:** src/hooks/use-foreground-location.android.ts, src/__tests__/foreground-location.android.test.tsx.
**Interface:** `useForegroundLocation({ enabled: boolean, requestOnEntry: boolean })` trả `position: { latitude; longitude; accuracy; timestamp } | null`, `status`, `errorMessage: string | null`, `requestLocation(): Promise<void>`. Caller owns screen focus; hook additionally gates AppState active. Non-Android callers must not start location work.

- [ ] Read installed expo-location docs/types before code and verify version57 API. Write failing tests: grant/deny/canAskAgain=false, services disabled, repeated requests single watcher, stale async watcher cleanup, focus/AppState stop/restart, first-fix failure/retry, no requests on non-Android. Mock GPS, never rely on real emulator location for unit tests.
- [ ] Run `npm test -- --runInBand --runTestsByPath src/__tests__/foreground-location.android.test.tsx`; expect missing hook failure.
- [ ] Implement watchPositionAsync with foreground-only High accuracy, desired 3000ms/5m update thresholds (OS may vary; no exact timing promise). No requestBackgroundPermissions/startLocationUpdates/task manager. Validate finite coordinates/bounds. First-fix 15s timeout reports unavailable without claiming coordinates; late fixes may recover only while session active. Clear timer/remove watcher on lifecycle stop; ignore stale session callbacks. Deduplicate watcher promises and permission requests. No remembered coordinates falsely labeled live after stop.
- [ ] Re-run tests, lint touched files, `npm run typecheck`. Commit `feat(location): track Android foreground position safely`.

## Task 2 — Distinct route markers and user dot
**Modify:** src/components/map/goong-map.types.ts, goong-maplibre-map.native.tsx, route-map.shared.tsx, route-map.native.tsx as needed.
**Create:** src/components/map/android-route-marker.tsx, src/__tests__/android-map-markers.test.tsx.
**Modify tests:** src/__tests__/goong-native-camera.test.tsx.
**Interfaces:** extend optional marker metadata `role?: 'origin' | 'destination'`, `title?: string`; map props add optional userLocation coordinates, followingUser boolean, onUserGesture callback. RouteMap add optional originRoleLabel ('Điểm đón'|'Xuất phát'), userLocation/follow controls; defaults backward compatible. Native renderer alone draws enriched marker badges; preserve old generic marker behavior for other uses. Shared producer populates Android metadata/colors conditionally, leaving web/iOS unchanged.

- [ ] Write failing tests: A green with Điểm đón/Xuất phát, B red with Điểm đến, blue/white user dot distinct from endpoint markers; no user dot when GPS unavailable; stable IDs and text accessibility. Ensure style recognizes role, not marker array index; no long address used as badge title.
- [ ] Write camera tests: location updates move camera only when followingUser; gestures stop follow; programmatic moves do not; coordinate changes never remount map, user dot excluded from route auto-fit bounds. Fit padding respects sheet settled height. Route-fitting does not override explicit GPS follow and does not repeatedly snap back after user pan.
- [ ] Implement native marker component/reuse Native MapLibre point/source rendering suited to installed package. Use theme colors/accessibility, render A/B+short label legibly with contrasting background. User location separate shape/layer with no endpoint connection/route recalculation. Do not enable a second MapLibre GPS provider in parallel with expo-location.
- [ ] Verify installed camera event payload to distinguish user interaction; if unavailable use touch/gesture signal rather than treating all onRegionWillChange events as user pan. Retain picker camera idle semantics and no continuous GPS reverse geocoding.
- [ ] Run marker/camera tests, touched-file lint/typecheck. Commit `feat(maps): distinguish Android endpoints and live user location`.

## Task 3 — Search/publish/picker integration
**Modify:** app/search.tsx, app/(tabs)/publish.tsx; src/components/map/route-map.shared.tsx, map-picker-modal.shared.tsx, map-picker-modal.native.tsx; src/hooks/use-goong-map-picker.ts.
**Create:** src/__tests__/android-location-flows.test.tsx.
**Consumes:** Task1 position lifecycle and Task2 map/follow props. Shared files add optional props/no-op behavior; do not change web execution paths.

- [ ] Inspect search map component composition and publish steps before edit. Write failing flow tests: entry search prompts once; denial still manual edit/search; valid GPS dot in search preview/fullscreen/picker; publish A label Xuất phát; one watcher per visible focused screen across modals; no publish GPS work when map not visible. Hardware back/modal close/refocus restores intended owner state.
- [ ] Search owner uses Android-only requestOnEntry and focus/app state; pass position to visible maps. Publish map-visible steps use existing permission automatically, prompting only via định vị. Implement per-active-map follow state: user action camera follows latest GPS with safe-area/sheet padding; manual drag disables follow. Returning to screen doesn't automatically overwrite camera/route selections.
- [ ] Picker receives shared position/requestLocation callback instead of making independent GPS calls; remove direct GPS request/getCurrentPosition from use-goong-map-picker where integrated. Keep optional fallback for non-Android behavior unchanged. Explicit định vị may center draft once; each subsequent live update must not update picker pin/address or trigger reverseGeocode; coordinate selection remains manual + explicit confirmation.
- [ ] RouteMap origin/destination refs and supplied computed route remain stable across GPS ticks. Assert routing/reverse call counts unchanged after repeated GPS events, origin/destination untouched until user confirms selection. Add progress/error + retry affordance for unavailable GPS, no prompt/render loop.
- [ ] Run new flows plus existing `goong-picker-state`, `shared-location-state`, `map-sheet-picker-ui`, `goong-native-camera` tests; lint exact changed files; typecheck. Commit `feat(search): integrate live Android map location and recenter controls`.

## Task 4 — Android verification and delivery
- [ ] Run focused unit tests added above plus current map/picker regressions, `npm run typecheck`, lint changed files, formatter check, `git diff --check`. Do not run unrelated heavy suites or change missing dependency versions.
- [ ] On Android emulator development build, inject moving GPS fixes via emulator controls: grant first entry, show blue dot, move GPS, press locate for follow, pan to stop camera while dot moves; confirm A/B readable at normal/fullscreen 14/50/90% sheet snaps.
- [ ] Test denial/permanent denial/GPS off/retry; reopen picker twice, confirm/cancel/back; step4/back; background/foreground; navigate away; ensure no duplicate watcher or unexpected camera remount/pin overwrite. Verify network routing counts remain stable while moving. Permission prompts are OS actions, not forced on every render.
- [ ] Android bundle smoke with `npx expo export --platform android --output-dir <workspace-owned-temp-dir>` if emulator unavailable; bundle does not prove native GPS behavior. Report emulator unverified explicitly instead of claiming realtime proven by mocks.
- [ ] Review git diff so web/iOS have no behavior change and unrelated dirty files are excluded. Commit any verification-driven fixes separately; do not auto-merge/push main. Deliver branch/commits, tests and precise device limitations.

## Handoff
Plan awaits user review before implementation. Execute inline using superpowers:executing-plans. Each task runs red→green tests and separate commit. No spec expansion, backend work or web visual redesign in this scope.
