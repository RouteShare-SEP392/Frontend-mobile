# RouteShare Design System — Plan (Colors · Icons · Button)

> **Status:** Draft, chưa implement. Màu chính đang chờ team chốt (xem §2.4).
> **Owner:** thành viên phụ trách global UI foundation.
> **Đối tượng đọc:** leader + agent của leader đang regenerate UI từ Mobbin MCP.

---

## 1. Mục tiêu & phạm vi

Tạo **một nền tảng UI dùng chung** để mọi màn hình (đặc biệt là UI mới được gen từ Mobbin) dùng cùng một bộ màu, icon và button — thay vì mỗi người tự chế.

**Hiện trạng (audit `app/` + `src/`, 2026-11-13):**

| Vấn đề | Số liệu |
|---|---|
| Mã hex hard-code khác nhau | 71 |
| Lần dùng màu mặc định Tailwind (`gray-*`, `red-*`, `amber-*`, `emerald-*`…) | 471 (51 shade) |
| Màu được khai báo ở 2 nơi phải sửa tay cho khớp | `tailwind.config.js` + `src/theme/colors.ts` |
| File import icon trực tiếp từ `lucide-react-native` | 85 |
| Size icon khác nhau đang dùng | 12, 14, 15, 16, 18, 20, 22, 24, 32, 40 |
| Chỗ tự dựng nút bằng `Pressable` / `TouchableOpacity` | 352 |
| Chỗ tự gắn `ActivityIndicator` (loading) | 50 |
| Component Button dùng chung | **chưa có** |

**Trong phạm vi:** design tokens (màu), component `Icon`, component `Button` / `IconButton`, quy ước sử dụng.

**Ngoài phạm vi:** migrate các màn cũ (leader làm khi regenerate), dark mode, typography, spacing scale.

**Không dùng shadcn / thư viện UI bên ngoài** (theo yêu cầu leader). Tự viết trên NativeWind (đã có trong dự án).

---

## 2. Design tokens (màu)

### 2.1 Kiến trúc file

```
src/theme/tokens.js      ← NGUỒN DUY NHẤT (plain CommonJS, không phải .ts)
        │
        ├──► tailwind.config.js   require('./src/theme/tokens') → className: bg-primary, text-ink…
        │
        └──► src/theme/colors.ts  import tokens → giá trị cho prop JS: <Icon color>, StyleSheet, map
```

- `tokens.js` là **file JS thuần** vì `tailwind.config.js` chạy trong Node lúc build; dùng `.js` để chắc chắn require được, không phụ thuộc loader TS.
- `colors.ts` được **giữ nguyên tên export cũ** (`colors.primary`, `colors.text`, `mapColors`…) nhưng lấy giá trị từ `tokens.js` → ~92 file đang import không bị vỡ.

### 2.2 Ba tầng token

| Tầng | Ví dụ | Ai dùng |
|---|---|---|
| **Palette (gốc)** | `brand.50…900`, `neutral.50…900`, `red.*`, `amber.*`, `blue.*` | Chỉ dùng bên trong `tokens.js` |
| **Semantic (ngữ nghĩa)** | `primary`, `primary-soft`, `on-primary`, `accent`, `ink`, `muted`, `subtle`, `canvas`, `surface`, `border`, `success`, `warning`, `danger`, `info` (+ `-soft`) | **Component & màn hình chỉ dùng tầng này** |
| **Map roles** | `map.pickup`, `map.dropoff`, `map.user`, `map.rest` | Component bản đồ |

`neutral` là thang xám **riêng, ngả nhẹ theo màu brand** — thay thế toàn bộ `gray-*` mặc định của Tailwind.

### 2.3 Cách dùng

```tsx
// className (NativeWind)
<View className="bg-surface border border-border" />
<Text className="text-ink" />  <Text className="text-muted" />

// prop JS (icon color, StyleSheet, map)
import { colors } from '@/theme/colors';
<MapMarker color={colors.map.pickup} />
```

### 2.4 Màu chính — CHỜ CHỐT

Team định hướng ban đầu: **xanh lá + trắng**. Tham khảo Mobbin (Grab, Bolt, Careem, BlaBlaCar — iOS):

| Hướng | Primary | Accent | Ghi chú |
|---|---|---|---|
| **A. Rêu + Chanh** *(đề xuất)* | `#1F5C45` | `#C8F25A` | Gần Careem; khác biệt rõ với Grab; code đã có ~816 chỗ dùng `brand-*` → chi phí chuyển thấp |
| B. Xanh ngọc | `#0F7B6C` | `#F5B841` | Tươi mát; hơi gần Xanh SM |
| C. Xanh lá tươi | `#16A34A` | `#0F172A` | Quen thuộc nhưng **rất giống Grab/Bolt** |

Giá trị cụ thể từng shade sẽ được điền sau khi chốt hướng. **Tên token không đổi** dù chọn hướng nào → leader có thể dùng tên token ngay từ bây giờ.

---

## 3. Icon

- Thư viện: **`lucide-react-native`** (đã cài) — chỉ là bộ icon SVG, không có component UI khác.
- Thêm wrapper `src/components/ui/icon.tsx`:

```tsx
import { MapPin } from 'lucide-react-native';
<Icon icon={MapPin} size="md" tone="primary" />
```

| Prop | Giá trị |
|---|---|
| `size` | `xs`=14 · `sm`=16 · `md`=20 (mặc định) · `lg`=24 · `xl`=32 |
| `tone` | tên semantic token: `ink` (mặc định), `muted`, `primary`, `on-primary`, `danger`, `success`, `warning`… |
| `strokeWidth` | mặc định 2 (đồng bộ toàn app) |

- Icon tự vẽ (logo, Google) giữ trong `src/components/icons/`, cùng nhận `size`/`tone`.

---

## 4. Button

File: `src/components/ui/button.tsx` (+ `icon-button.tsx`). Tự viết trên `Pressable` + NativeWind.

```tsx
<Button variant="primary" size="lg" leftIcon={Car} loading={submitting} fullWidth onPress={book}>
  Đặt chỗ
</Button>
<IconButton icon={X} variant="ghost" accessibilityLabel="Đóng" onPress={close} />
```

| Prop | Giá trị |
|---|---|
| `variant` | `primary` · `secondary` (nền primary-soft) · `outline` · `ghost` · `danger` |
| `size` | `sm` (h-9) · `md` (h-11, mặc định) · `lg` (h-13) |
| `loading` | hiện spinner, khóa bấm, giữ nguyên kích thước nút |
| `disabled` | mờ + khóa bấm |
| `leftIcon` / `rightIcon` | icon lucide, tự lấy size/màu theo variant |
| `fullWidth` | chiếm hết chiều ngang |

- Trạng thái nhấn (pressed) dùng shade đậm hơn của token, không dùng opacity tùy hứng.
- Hình dạng (bo góc, chiều cao) chốt theo tham khảo Mobbin trước khi code.
- Test (jest + @testing-library/react-native): render từng variant; không gọi `onPress` khi `loading`/`disabled`; có `accessibilityRole="button"`.

---

## 5. Quy ước cho người & agent (sẽ thêm vào `Frontend-mobile/AGENTS.md`)

1. **Không** viết mã hex trong component/màn hình. Dùng semantic token (className hoặc `colors.*`).
2. **Không** dùng màu mặc định Tailwind (`gray-*`, `red-*`, `emerald-*`, `amber-*`…). Dùng `neutral-*` hoặc semantic (`danger`, `warning`…).
3. Icon luôn qua `<Icon>`; không truyền `size` số tự do.
4. Nút bấm có hành động chính/phụ dùng `<Button>` / `<IconButton>`; không tự dựng `Pressable` + `ActivityIndicator`.
5. Cần màu/biến thể mới → thêm vào `tokens.js` / component, không tạo cục bộ.

---

## 6. Phối hợp với việc regenerate UI (tránh conflict)

| File | Loại thay đổi | Rủi ro conflict |
|---|---|---|
| `src/theme/tokens.js`, `src/components/ui/icon.tsx`, `button.tsx`, `icon-button.tsx` | **File mới** | Không có |
| `tailwind.config.js`, `src/theme/colors.ts` | Sửa file chung | **Có**, nếu leader cũng sửa 2 file này |
| `AGENTS.md` | Thêm 1 mục | Thấp |
| `app/**`, component tính năng | **Không đụng** | Không có |

**Đề xuất cho leader:**
1. Merge **tokens trước** (PR nhỏ, sớm) → UI gen từ Mobbin dùng token ngay, không phải sửa lại sau.
2. Trong lúc chờ: agent của leader **không thêm màu mới vào `tailwind.config.js` / `colors.ts`** và không hard-code hex; nếu cần màu, dùng tên semantic ở §2.2.
3. Button/Icon merge ngay sau; màn đã gen trước đó thay sang `<Button>` / `<Icon>` khi tiện.

## 7. Thứ tự thực hiện

1. Chốt hướng màu (§2.4) + hình dạng button.
2. `tokens.js` → nối `tailwind.config.js` + `colors.ts` → PR #1.
3. `Icon` → PR #2.
4. `Button` / `IconButton` + test → PR #3.
5. Quy ước vào `AGENTS.md` + màn demo (dev only) để xem toàn bộ token/variant.

