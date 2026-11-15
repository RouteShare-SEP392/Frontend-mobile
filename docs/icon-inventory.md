# RouteShare — Tổng hợp icon đang dùng (Frontend-mobile)

> Quét tự động `app/` và `src/` (bỏ `node_modules`, `__tests__`) trên nhánh `feat/ui-prototype-screens`, ngày 13/11/2026.
> **App thật** = màn hình sản phẩm. **Prototype** = `src/prototype`, `app/prototype` (chỉ chạy ở dev, đã theo design system).
> Thư viện: `lucide-react-native` + 2 icon tự vẽ trong `src/components/icons/` (`RouteShareLogo`, `GoogleIcon`).

## 1. Tổng quan

| Chỉ số | App thật | Prototype |
|---|---:|---:|
| File import lucide | 84 | 65 |
| Icon khác nhau | 74 | 84 |
| Lần render icon trực tiếp `<Lucide size={…} color={…} />` | 211 | 0 |
| Lần render qua `<Icon>` dùng chung | 0 | 100% |
| Cỡ icon khác nhau (px) | 20 cỡ: 10–40 | 7 cỡ theo thang `xs…3xl` |
| Màu hex viết cứng trong icon | 103 lần · 22 mã | 0 |

Tổng cộng **108 icon Lucide** (24 chỉ ở app thật, 34 chỉ ở prototype, 50 dùng ở cả hai).

**Cỡ icon trong app thật (px → số lần):** 10·1, 11·2, 12·12, 13·4, 14·10, 15·6, **16·42**, 17·2, **18·75**, 20·13, 21·1, 22·14, 24·5, 26·1, 28·2, 32·6, 34·2, 36·2, 38·1, 40·4.

**Mã hex viết cứng nhiều nhất (app thật):** `#1f5c45`·25, `#5b6660`·13, `#1a1f1c`·12, `#9ca3af`·10, `#ef4444`·9, `#ffffff`·8, `#dc2626`·4, `#d97706`·3 … Trong 22 mã, **10 mã không có trong `tokens.js`**: `#6b7280`, `#4b5563`, `#374151`, `#1f2937`, `#64746e`, `#86988f`, `#94a3a0`, `#059669`, `#10b981`, `#3b82f6`.

## 2. Danh sách icon theo nhóm ý nghĩa

Cột *Cỡ đang dùng*: số = px viết cứng (app thật), chữ = thang của `<Icon>` (prototype).

### Điều hướng (14)

| Icon | App thật | Prototype | Cỡ đang dùng | Ghi chú | Dùng ở (app thật) |
|---|---:|---:|---|---|---|
| `ChevronRight` | 13 | 3 | 15, 16, 17, 18, md |  | app/(tabs)/profile, app/(tabs)/publish, app/chat/[id], components/home/date-picker-modal, components/home/upcoming-trip-card, components/notifications/notification-card, +7 |
| `ChevronLeft` | 9 | 1 | 16, 20, 22, 24 |  | app/chat/[id], app/published-trip-detail, app/search, components/home/date-picker-modal, components/map/map-picker-modal.ios, components/map/route-map.ios, +3 |
| `ChevronDown` | 5 | 2 | 14, 18, md |  | components/driver-kyc/license-class-picker, components/publish/publish-departure-fields, components/publish/publish-schedule-step, components/trip-detail/stop-selector-card, components/trip-detail/trip-section |
| `ArrowRight` | 1 | 4 | 16, sm, lg, xs |  | app/published-trip-detail |
| `ChevronUp` | 4 | 1 | 16, 18, md |  | components/map/map-picker-modal.ios, components/publish/publish-schedule-step, components/trip-detail/stop-selector-card, components/trip-detail/trip-section |
| `ArrowLeft` | 1 | 3 | 20 |  | app/(auth)/forgot-password |
| `Home` | 3 | — | 16 | Tên cũ → nên dùng `House` | app/(tabs)/_layout, components/home/saved-place-chip, components/search/location-option-row |
| `PlusCircle` | 2 | 1 | — | Tên cũ → nên dùng `CirclePlus` | app/(tabs)/_layout, components/home/home-service-grid |
| `Maximize2` | 3 | — | 16, 20 |  | components/booking/booking-journey-map, components/map/goong-maplibre-map.native, components/map/route-map.ios |
| `Minimize2` | 1 | — | 20 |  | components/booking/booking-journey-map |
| `ArrowUp` | 1 | — | 18 |  | components/publish/publish-waypoint-list |
| `ArrowDown` | 1 | — | 18 |  | components/publish/publish-waypoint-list |
| `ArrowUpDown` | 1 | — | 16 |  | components/search/search-location-fields |
| `CornerUpRight` | — | 1 | xl |  | — |

### Thao tác (25)

| Icon | App thật | Prototype | Cỡ đang dùng | Ghi chú | Dùng ở (app thật) |
|---|---:|---:|---|---|---|
| `X` | 9 | 5 | 16, 18, 21 |  | app/(auth)/forgot-password, app/(auth)/sign-in, app/(auth)/sign-up, app/fixed-schedules, components/booking/booking-journey-map, components/home/date-picker-modal, +3 |
| `Plus` | 9 | 5 | 14, 15, 16, 18, 22, md |  | app/(tabs)/my-trips, app/emergency-contacts, app/fixed-schedules, components/driver-kyc/driver-kyc-hub, components/home/time-picker-modal, components/map/goong-maplibre-map.native, +3 |
| `Pencil` | 4 | 2 | 15, 16, 18, xs |  | app/emergency-contacts, app/fixed-schedules, components/booking/repeat-passenger-action, components/results/search-summary-bar |
| `Minus` | 4 | 2 | 14, 16, 18, 22 |  | components/home/time-picker-modal, components/map/goong-maplibre-map.native, components/map/map-zoom-controls, components/search/seats-stepper |
| `Camera` | 2 | 3 | 11, 18, lg, sm |  | app/edit-profile, components/driver-kyc/photo-upload-field |
| `Check` | 5 | — | 10, 14, 18 |  | app/edit-profile, app/fixed-schedules, components/home/time-picker-modal, components/publish/publish-recurring-confirmation, components/publish/recurring-weekdays |
| `RefreshCw` | 4 | — | 16, 18 |  | app/(tabs)/publish, app/driver-onboarding, app/profile-detail, app/verify-phone |
| `Trash2` | 3 | 1 | 15, 18 | Tên cũ → nên dùng `Trash` | app/emergency-contacts, app/fixed-schedules, components/publish/publish-waypoint-list |
| `Search` | 2 | 2 | 18, md |  | app/search, components/home/home-search-entry |
| `Share2` | 1 | 2 | 16 |  | app/published-trip-detail |
| `Settings` | 1 | 2 | 22 |  | components/map/goong-maplibre-map.native |
| `Lock` | 1 | 2 | 18, sm, xs |  | components/ui/password-input |
| `LogOut` | 1 | 1 | 18 |  | app/(tabs)/profile |
| `Send` | 1 | 1 | 18 |  | components/messages/chat-input |
| `Repeat` | 1 | 1 | 16 |  | components/search/fixed-schedule-row |
| `EllipsisVertical` | — | 2 | — |  | — |
| `Edit3` | 1 | — | 14, 18 | Tên cũ → nên dùng `PenLine` | app/profile-detail |
| `Ellipsis` | 1 | — | 22 |  | components/active-trip/driver-trip-menu |
| `UploadCloud` | 1 | — | 22 | Tên cũ → nên dùng `CloudUpload` | components/driver-kyc/photo-upload-field |
| `Eye` | 1 | — | 18 |  | components/ui/password-input |
| `EyeOff` | 1 | — | 18 |  | components/ui/password-input |
| `Play` | — | 1 | — |  | — |
| `SlidersHorizontal` | — | 1 | — |  | — |
| `ImagePlus` | — | 1 | lg |  | — |
| `Download` | — | 1 | — |  | — |

### Trạng thái & thông báo (16)

| Icon | App thật | Prototype | Cỡ đang dùng | Ghi chú | Dùng ở (app thật) |
|---|---:|---:|---|---|---|
| `AlertCircle` | 7 | — | 15, 18, 40 | Tên cũ → nên dùng `CircleAlert` | app/(auth)/forgot-password, app/(auth)/sign-in, app/(auth)/sign-up, app/published-trip-detail, app/verify-phone, components/driver-kyc/rejection-notice, +1 |
| `Bell` | 4 | 3 | 20, 26, md |  | app/(tabs)/profile, app/notifications, components/home/home-header, components/notifications/notification-card |
| `CheckCircle2` | 6 | — | 12, 18, 36 | Tên cũ → nên dùng `CircleCheck` | app/(auth)/forgot-password, app/(auth)/sign-up, app/(tabs)/publish, app/verify-phone, components/driver-kyc/driver-kyc-hub, components/driver-kyc/kyc-status-badge |
| `Sparkles` | 3 | 2 | 18, 20, sm |  | app/(tabs)/publish, app/profile-detail, components/results/results-filter-pills |
| `XCircle` | 4 | 1 | 12, 18, 32 | Tên cũ → nên dùng `CircleX` | app/(tabs)/publish, components/active-trip/driver-trip-menu, components/driver-kyc/driver-kyc-hub, components/driver-kyc/kyc-status-badge |
| `Info` | 3 | 2 | 16, 17, sm, md |  | app/profile-detail, components/publish/publish-schedule-step, components/publish/recurring-calendar-preview |
| `TriangleAlert` | 1 | 3 | 18, md |  | components/active-trip/driver-trip-menu |
| `CircleCheckBig` | — | 3 | 2xl, 3xl |  | — |
| `Heart` | 1 | 1 | lg |  | app/(tabs)/profile |
| `CircleAlert` | 1 | 1 | md |  | components/notifications/notification-card |
| `BadgeCheck` | 1 | 1 | 16, md |  | components/results/trip-result-card |
| `CircleCheck` | 1 | — | — |  | components/notifications/notification-card |
| `FlaskConical` | — | 1 | xs |  | — |
| `CircleHelp` | — | 1 | — | Tên cũ → nên dùng `CircleQuestionMark` | — |
| `SearchX` | — | 1 | — |  | — |
| `Award` | — | 1 | — |  | — |

### Di chuyển & bản đồ (18)

| Icon | App thật | Prototype | Cỡ đang dùng | Ghi chú | Dùng ở (app thật) |
|---|---:|---:|---|---|---|
| `Car` | 13 | 7 | 12, 13, 14, 15, 18, 34, sm |  | app/(tabs)/_layout, app/(tabs)/profile, app/(tabs)/publish, app/published-trip-detail, components/driver-kyc/driver-kyc-hub, components/driver-kyc/onboarding-intro, +7 |
| `MapPin` | 7 | 5 | 12, 16, 18, 22, xl, sm, lg, md |  | components/active-trip/active-trip-next-stop, components/common/route-marker, components/map/map-picker-modal.ios, components/results/results-filter-pills, components/results/trip-result-card, components/search/location-option-row, +1 |
| `CarFront` | — | 5 | lg, sm |  | — |
| `LocateFixed` | 3 | 1 | 20, 22, md |  | components/active-trip/active-trip-map, components/map/goong-maplibre-map.native, components/map/map-picker-modal.ios |
| `Bike` | 2 | 2 | — |  | components/driver-kyc/driver-kyc-hub, components/driver-kyc/vehicle-form-fields |
| `Navigation` | 2 | 2 | 18, 34 |  | components/map/android-route-marker, components/map/map-picker-modal.ios |
| `Briefcase` | 2 | 1 | 16 |  | components/home/saved-place-chip, components/search/location-option-row |
| `Coffee` | 1 | 2 | 12, lg |  | components/trips/published-trip-card |
| `KeyRound` | — | 3 | xl |  | — |
| `Map` | 1 | 1 | 16, sm |  | components/search/location-suggestion-list |
| `Armchair` | 1 | — | — |  | components/trip-detail/trip-section |
| `Footprints` | — | 1 | xs |  | — |
| `Route` | — | 1 | — |  | — |
| `Wrench` | — | 1 | xl |  | — |
| `Radio` | — | 1 | xs |  | — |
| `ScanLine` | — | 1 | 3xl |  | — |
| `QrCode` | — | 1 | 3xl |  | — |
| `DoorOpen` | — | 1 | — |  | — |

### Thời gian & lịch (8)

| Icon | App thật | Prototype | Cỡ đang dùng | Ghi chú | Dùng ở (app thật) |
|---|---:|---:|---|---|---|
| `Clock` | 10 | 3 | 12, 16, 18, 20, 32, xl, sm, xs, md |  | app/(tabs)/publish, app/fixed-schedules, components/driver-kyc/driver-kyc-hub, components/driver-kyc/kyc-status-badge, components/home/time-picker-modal, components/publish/publish-departure-fields, +4 |
| `Calendar` | 7 | — | 18 |  | app/(tabs)/profile, app/profile-detail, components/home/date-picker-modal, components/profile/date-of-birth-field, components/profile/date-of-birth-field.web, components/publish/publish-departure-fields, +1 |
| `History` | 1 | 4 | 16, xs | Tên cũ → nên dùng `RotateCcwClock` | components/search/recent-search-row |
| `CalendarDays` | 4 | — | 40 |  | app/(tabs)/profile, app/fixed-schedules, components/home/home-service-grid, components/publish/publish-mode-picker |
| `CalendarClock` | 1 | 3 | 16, 28, md |  | app/trip-search-results |
| `Clock3` | 3 | — | 14 |  | components/active-trip/active-trip-next-stop, components/notifications/notification-card, components/trip-detail/trip-section |
| `Timer` | — | 3 | xs, md, xl |  | — |
| `Hourglass` | — | 1 | xl |  | — |

### Người dùng & liên lạc (11)

| Icon | App thật | Prototype | Cỡ đang dùng | Ghi chú | Dùng ở (app thật) |
|---|---:|---:|---|---|---|
| `Phone` | 8 | 6 | 12, 18, 20, 32, 36, 40, xl |  | app/(tabs)/profile, app/emergency-contacts, app/profile-detail, app/published-trip-detail, app/verify-phone, components/active-trip/active-trip-next-stop, +2 |
| `Users` | 2 | 4 | 13, 14, xs |  | components/home/upcoming-trip-card, components/trip-detail/trip-section |
| `User` | 5 | — | 18 |  | app/(auth)/sign-up, app/(tabs)/_layout, app/edit-profile, app/profile-detail, components/search/seats-stepper |
| `MessageSquare` | 3 | 2 | 14, 28, sm |  | app/(tabs)/_layout, app/(tabs)/messages, components/trips/booking-card |
| `IdCard` | 2 | 3 | 18, xl |  | components/driver-kyc/driver-kyc-hub, components/driver-kyc/onboarding-intro |
| `Mail` | 4 | — | 18 |  | app/(auth)/forgot-password, app/(auth)/sign-in, app/(auth)/sign-up, app/profile-detail |
| `FileText` | 2 | 1 | 18 |  | components/driver-kyc/driver-kyc-hub, components/driver-kyc/onboarding-intro |
| `Smartphone` | 1 | 2 | 38, xl |  | components/driver-kyc/phone-required |
| `UserRound` | 2 | — | 18 |  | components/driver-kyc/driver-kyc-hub, components/driver-kyc/onboarding-intro |
| `UserPlus` | 1 | — | — |  | components/booking/repeat-passenger-action |
| `Mic` | — | 1 | — |  | — |

### Tiền & thanh toán (12)

| Icon | App thật | Prototype | Cỡ đang dùng | Ghi chú | Dùng ở (app thật) |
|---|---:|---:|---|---|---|
| `Star` | 7 | 3 | 11, 12, 13, 18, xs, md |  | app/(tabs)/profile, app/published-trip-detail, app/search, components/booking/rating-picker, components/profile/profile-rating-summary, components/results/trip-result-card, +1 |
| `Wallet` | 3 | 6 | xl |  | app/(tabs)/profile, components/home/home-service-grid, components/trip-detail/trip-section |
| `Receipt` | — | 3 | md |  | — |
| `ArrowUpRight` | 1 | 1 | 18, md |  | components/notifications/notification-detail |
| `Banknote` | — | 2 | — |  | — |
| `Landmark` | — | 2 | md |  | — |
| `TrendingUp` | — | 1 | — |  | — |
| `CreditCard` | — | 1 | — |  | — |
| `Ticket` | — | 1 | — |  | — |
| `Zap` | — | 1 | — |  | — |
| `ArrowDownLeft` | — | 1 | md |  | — |
| `ArrowDownToLine` | — | 1 | — |  | — |

### An toàn (4)

| Icon | App thật | Prototype | Cỡ đang dùng | Ghi chú | Dùng ở (app thật) |
|---|---:|---:|---|---|---|
| `ShieldCheck` | 6 | 6 | 16, 18, 22, 32, xs, xl, md, sm |  | app/(auth)/forgot-password, app/(auth)/sign-up, app/(tabs)/profile, app/(tabs)/publish, app/published-trip-detail, app/verify-phone |
| `ShieldAlert` | 4 | 2 | 2xl, 20, 32, 40 |  | app/(tabs)/publish, components/home/phone-verification-banner, components/publish/publish-eligibility-gate, components/publish/publish-suspension-modal |
| `Flag` | — | 2 | — |  | — |
| `Siren` | — | 1 | 3xl |  | — |

## 3. Vấn đề phát hiện

### 3.1 Cùng một ý nghĩa nhưng dùng nhiều icon khác nhau

| Ý nghĩa | Icon đang dùng | Đề xuất chọn 1 |
|---|---|---|
| Quay lại | `ChevronLeft` (9 file app thật), `ArrowLeft` (1 file app thật, 3 prototype) | `ChevronLeft` |
| Đóng | `X`, `XCircle` | `X` (nút đóng) · `CircleX` chỉ cho trạng thái lỗi/từ chối |
| Thành công | `Check`, `CheckCircle2`, `CircleCheck`, `CircleCheckBig` | `Check` (dấu tick nhỏ) · `CircleCheck` (trạng thái) |
| Lỗi / cảnh báo | `AlertCircle`, `CircleAlert`, `TriangleAlert`, `ShieldAlert` | `CircleAlert` (lỗi form) · `TriangleAlert` (cảnh báo) · `ShieldAlert` (SOS) |
| Xe | `Car` (13 file app thật, 7 prototype), `CarFront` (5 prototype) | `Car` (danh sách) · `CarFront` chỉ cho thẻ tài xế/xe |
| Sửa | `Pencil`, `Edit3` | `Pencil` |
| Thời gian | `Clock`, `Clock3`, `Timer`, `Hourglass` | `Clock` (giờ) · `Timer` (đếm ngược) |
| Lịch | `Calendar`, `CalendarDays`, `CalendarClock` | `Calendar` (ngày) · `CalendarClock` (lịch cố định) |
| Thêm khác | `Ellipsis`, `EllipsisVertical` | `EllipsisVertical` |
| Người dùng | `User`, `UserRound` | `UserRound` |

### 3.2 Tên icon cũ (alias) của Lucide

Lucide đã đổi tên các icon dưới; tên cũ vẫn chạy nhưng là bí danh, dễ gây trùng (đã có file dùng cả hai tên):
- `AlertCircle` → `CircleAlert` — **cả hai tên đang cùng tồn tại trong code**
- `CheckCircle2` → `CircleCheck` — **cả hai tên đang cùng tồn tại trong code**
- `Home` → `House`
- `PlusCircle` → `CirclePlus`
- `XCircle` → `CircleX`
- `Trash2` → `Trash`
- `Edit3` → `PenLine`
- `UploadCloud` → `CloudUpload`
- `History` → `RotateCcwClock`
- `CircleHelp` → `CircleQuestionMark`

### 3.3 Cỡ và màu không theo quy ước (chỉ ở app thật)

- **20 cỡ px khác nhau**, nhiều cỡ lẻ (11, 13, 15, 17, 21, 26, 34, 38) không thuộc thang nào.
- **103 lần viết mã hex** trực tiếp vào `color`; 89 lần khác dùng `colors.*` (đúng token nhưng chưa qua `<Icon>`).
- **Chưa file nào** của app thật dùng `<Icon>` (component mới có từ nhánh `feat/design-system-foundation`).

## 4. Bảng quy đổi khi migrate sang `<Icon>`

| Cỡ px hiện tại | → `size` | | Màu hiện tại | → `tone` |
|---|---|---|---|---|
| 10–14 | `xs` (14) | | `#1f5c45`, `colors.primary` | `primary` |
| 15–16 | `sm` (16) | | `#1a1f1c`, `#1f2937`, `colors.text*` | `ink` |
| 17–20 | `md` (20) | | `#5b6660`, `#6b7280`, `#4b5563`, `#374151`, `#64746e` | `muted` |
| 21–24 | `lg` (24) | | `#9ca3af`, `#94a3a0`, `#86988f`, `#d1d5db` | `subtle` |
| 26–40 | `xl` (32) | | `#ef4444`, `#dc2626`, `#b91c1c` | `danger` / `danger-strong` |
| 48 | `2xl` | | `#d97706`, `#b45309` | `warning` / `warning-strong` |
| 72 | `3xl` | | `#059669`, `#10b981` | `success` (đổi nhẹ sắc độ) |
| | | | `#3b82f6` | `info` |
| | | | `#ffffff` | `on-primary` |
| | | | `#f59e0b` | `star` |

> Quy đổi 18 px → `md` (20 px) làm icon to hơn 2 px ở 75 chỗ; nếu team muốn giữ 18 px thì cần thêm một bậc vào `ICON_SIZES` thay vì để số lẻ.

## 5. Icon tự vẽ

| Component | File | Dùng cho | Ghi chú |
|---|---|---|---|
| `RouteShareLogo` | `src/components/icons/routeshare-logo.tsx` | Logo app (login, onboarding, loading, biên nhận) | Nhận `size`, `variant`; giữ riêng, không qua `<Icon>` |
| `GoogleIcon` | `src/components/icons/google-icon.tsx` | Nút "Tiếp tục với Google" | Logo thương hiệu, giữ màu gốc của Google |
