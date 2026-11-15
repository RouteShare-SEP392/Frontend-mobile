# Cách sửa FE

> **Đối tượng đọc:** cả nhóm Frontend-mobile (và agent hỗ trợ code).
> **Ngày đo:** 14/11/2026. Đo trên 218 file `.tsx` trong `app/` và `src/`, không tính `src/prototype/`, `src/__tests__/`, `src/theme/`.
> **Liên quan:** quy định gốc ở [AGENTS.md](../AGENTS.md); màu, icon và button ở [design-system-plan.md](./design-system-plan.md).

## Tóm tắt

| Câu hỏi | Trả lời ngắn |
|---|---|
| **1. Code mobile đã đồng bộ chưa (tách UI và logic)?** | **Mới được một phần.** Khoảng 2/3 màn hình đã đúng mẫu "màn hình chỉ ghép UI, logic nằm trong hook". Còn 9 màn hình gọi API thẳng trong `app/`, và 31 file dài hơn 200 dòng. |
| **2. UI mobile đã hợp lý chưa (tránh mỗi trang một kiểu)?** | **Chưa.** Đã có token màu và bộ component dùng chung, nhưng gần như chưa ai dùng: `Card` dùng 1 lần, `ListRow` 0 lần, trong khi 38 file tự chép class thẻ, 31 file dùng `TouchableOpacity` và 35 file tự đặt `ActivityIndicator`. |

**Nguyên nhân gốc:** quy định đã có trong `AGENTS.md` nhưng trước đây không có công cụ kiểm tra. Từ nay lint đã kiểm tra (xem [§3](#3-cơ-chế-bắt-buộc-lint)). **Không viết lại toàn bộ một lần.** Ai sửa file nào thì làm cho file đó đúng chuẩn.

---

## 1. Tách UI và logic

### 1.1 Quy ước (bắt buộc với code mới)

```
app/<màn hình>.tsx          → CHỈ ghép UI: gọi 1 hook, truyền props xuống component
src/hooks/use-<màn hình>.ts → state, query/mutation Apollo, điều hướng, Alert, xử lý lỗi
src/lib/*.ts                → hàm thuần (tính toán, định dạng, map dữ liệu), dễ test
src/components/<tính năng>/ → khối UI nhận props, không gọi API
```

Một màn hình đạt chuẩn trông như thế này:

```tsx
export default function TripHistoryScreen() {
  const trips = useMyTrips('history');           // toàn bộ logic nằm trong hook
  return (
    <Screen header={<ScreenHeader title="Lịch sử chuyến đi" />}>
      <MyTripList trips={trips} history emptyMessage="…" />
    </Screen>
  );
}
```

Dấu hiệu một file màn hình **chưa đạt**:
- import `@apollo/client`;
- có từ 2 `useState` trở lên, có `useEffect`, có `Alert.alert`;
- tự tính toán dữ liệu bằng nhiều `useMemo`;
- dài hơn khoảng 200 dòng.

### 1.2 Hiện trạng

**Màn hình đã đạt** (dùng làm mẫu khi viết mới): `search`, `trip-search-results`, `(tabs)/index`, `(tabs)/my-trips`, `(tabs)/messages`, `chat/[id]`, `trip-history`, `my-reviews`, `recurring-trips`, các màn `(auth)/*`.

**Màn hình cần sửa**, xếp theo mức ưu tiên:

| # | File | Dòng | Apollo | `useState` | `useEffect` | `Alert` | Vấn đề chính |
|---|---|---|---|---|---|---|---|
| 1 | [published-trip-detail.tsx](../app/published-trip-detail.tsx) | 533 | 3 | 1 | 0 | 0 | 2 query và khoảng 8 `useMemo` tính dữ liệu bản đồ ngay trong màn hình |
| 2 | [booking/[id].tsx](../app/booking/[id].tsx) | 237 | 5 | 2 | 2 | 1 | Query, mutation và effect trộn với UI |
| 3 | [recurring-enrollment.tsx](../app/recurring-enrollment.tsx) | 310 | 4 | 4 | 1 | 2 | Logic đăng ký nằm hết trong màn hình |
| 4 | [fixed-schedules.tsx](../app/fixed-schedules.tsx) | 245 | 0 | 4 | 0 | 3 | Cả form (state, kiểm tra dữ liệu, Alert) nằm trong màn hình |
| 5 | [trip-change.tsx](../app/trip-change.tsx) | 202 | 4 | 2 | 2 | 1 | Như #2 |
| 6 | [trip-reviews.tsx](../app/trip-reviews.tsx) | 187 | 4 | 1 | 1 | 0 | Query và gửi đánh giá trong màn hình |
| 7 | [(tabs)/publish.tsx](../app/(tabs)/publish.tsx) | 394 | 2 | 0 | 0 | 0 | Quá dài, cần tách component |
| 8 | [(tabs)/profile.tsx](../app/(tabs)/profile.tsx) | 211 | 2 | 0 | 0 | 3 | Query và Alert trong màn hình |
| 9 | [repeat-passengers.tsx](../app/repeat-passengers.tsx) | 195 | 2 | 2 | 0 | 0 | Query trong màn hình |

Ngoài ra còn 31 file `.tsx` dài hơn 200 dòng, phần lớn là component bản đồ.

### 1.3 Cách sửa một màn hình (từng bước)

Ví dụ đã làm: [my-reviews.tsx](../app/my-reviews.tsx) cùng hook [use-my-reviews.ts](../src/hooks/use-my-reviews.ts), và [recurring-trips.tsx](../app/recurring-trips.tsx) cùng hook [use-recurring-templates.ts](../src/hooks/use-recurring-templates.ts).

1. Tạo `src/hooks/use-<màn hình>.ts`. Chuyển vào đó: `useQuery` / `useMutation`, `useState`, `useEffect`, `useFocusEffect`, `Alert`, `router.push`.
2. Hook trả về **dữ liệu đã sẵn để hiển thị** và **hàm hành động có tên rõ ràng**, ví dụ `{ page, loading, error, refresh, loadMore }`. Không trả về nguyên object `query` của Apollo.
3. Phần tính toán thuần (map dữ liệu, định dạng, sắp xếp) đưa vào `src/lib/` và viết test riêng.
4. Khối UI lớn hơn khoảng 60 dòng thì tách thành component trong `src/components/<tính năng>/`.
5. Chạy `npx tsc --noEmit`, `npx eslint <file>` và test liên quan. **Test cũ phải qua mà không cần sửa.** Nếu phải sửa test, nghĩa là hành vi đã đổi.

---

## 2. UI đồng bộ giữa các trang

### 2.1 Bộ khối dùng chung (dùng cái này, không tự dựng)

Tất cả nằm trong `src/components/ui/`.

| Cần làm gì | Dùng | Không làm |
|---|---|---|
| Khung trang (vùng an toàn, cuộn, nút dưới cùng, tránh bàn phím) | `<Screen header footer scroll keyboardAvoiding>` | Tự ghép `SafeAreaView` + `ScrollView` + padding đáy |
| Header trang con | `<ScreenHeader title subtitle right leading onPressTitle variant>` | Tự dựng nút quay lại `ChevronLeft` / `ArrowLeft` |
| Nút hành động | `<Button variant size loading leftIcon fullWidth>` | `Pressable` / `TouchableOpacity` + `bg-primary` + `ActivityIndicator` |
| Nút chỉ có icon | `<IconButton icon accessibilityLabel variant>` | Tự dựng nút tròn |
| Đang tải | `<LoadingState message variant="block\|inline">` | Tự đặt `<ActivityIndicator>` |
| Lỗi | `<ErrorState message onRetry variant>` | Dòng chữ đỏ kèm "Chạm để thử lại" tự viết |
| Trống | `<EmptyState art title body action>` | Đoạn chữ "Chưa có…" tự viết |
| Thẻ | `<Card className="…">` | Chép `bg-surface rounded-2xl p-4 border …` |
| Chọn 1 trong vài lựa chọn | `<Segmented options value onChange>` (có kiểu dữ liệu, có icon) | Tự dựng hàng tab |
| Dòng danh sách hoặc menu | `<ListRow>` | Tự dựng hàng có icon, chữ và mũi tên |
| Ảnh đại diện, sao, nhãn | `<Avatar>`, `<Stars>`, `<Badge>` | Tự vẽ lại |
| Icon | `<Icon icon={X} size="md" tone="primary">` | `<X size={18} color="#…">` |
| Hình minh hoạ, icon ô dịch vụ | `<UberTileIcon name size>` | Ảnh hoặc SVG ngoài |
| Màu | token: `bg-primary`, `text-ink`, `text-muted`, `bg-surface`, `text-on-primary`… | Mã hex, `bg-white`, `text-black`, `gray-*` |

**Đang tải / lỗi / trống luôn theo cùng một thứ tự:**

```tsx
loading ? <LoadingState /> : error ? <ErrorState message="…" onRetry={refresh} /> : <EmptyState … />
```

`ErrorState` chỉ nhận **chữ tiếng Việt đã dịch sẵn**. Không truyền `error.message` của backend hay của mạng vào.

### 2.2 Hiện trạng

| Chỉ số | Hiện tại | Mục tiêu |
|---|---|---|
| File dùng `TouchableOpacity` | 31 file, 234 chỗ | 0 |
| File tự đặt `ActivityIndicator` | 35 file | Chỉ còn trong `components/ui/` |
| File tự chép class thẻ | 38 file | Dùng `<Card>` |
| Class `bg-white` / `text-white` / `black` | 68 chỗ ở 40 file | 0 |
| Mã hex ngoài theme | 117 chỗ ở 22 file (phần lớn là bản đồ) | Chuyển sang token `map.*` |
| `style={{…}}` viết tại chỗ | 50 chỗ ở 28 file | Chỉ cho giá trị động |
| Số lần dùng `<Button>` / `<ScreenHeader>` | 20 / 20 | Mọi nút / mọi trang con |
| Số lần dùng `<Card>` / `<ListRow>` / `<Segmented>` | 1 / 0 / 2 | Tăng dần |
| Số lần dùng `<Screen>` / `<LoadingState>` / `<ErrorState>` / `<EmptyState>` | 3 / 4 / 4 / 4 | Mọi trang mới |

### 2.3 Bảng thay thế khi sửa file

| Gặp trong code | Đổi thành |
|---|---|
| `<TouchableOpacity className="bg-primary …"><Text className="text-white">Lưu</Text>` | `<Button>Lưu</Button>` |
| `{busy ? <ActivityIndicator color="white" /> : <Text>Gửi</Text>}` trong nút | `<Button loading={busy}>Gửi</Button>` |
| `{loading && <ActivityIndicator color={colors.primary} />}` | `{loading && <LoadingState variant="inline" />}` |
| `<Pressable onPress={refetch}><Text className="text-danger">Không tải được… Chạm để thử lại.</Text>` | `<ErrorState variant="inline" message="Không tải được…" onRetry={refetch} />` |
| `<Text className="text-muted">Chưa có …</Text>` | `<EmptyState art="…" title="Chưa có …" body="…" />` |
| `<View className="bg-surface rounded-2xl p-4 border border-border">` | `<Card>` |
| `<SafeAreaView edges={['top','bottom']}>` + `<ScreenHeader>` + `<ScrollView>` | `<Screen header={<ScreenHeader … />} scroll>` |
| `text-white` trên nền màu chính | `text-on-primary` |
| `bg-white` | `bg-surface` |

### 2.4 Lỗi cần biết: `active:` trên `View` / `Text`

NativeWind v4 tự biến `View` / `Text` có class `active:` thành một `Pressable` riêng, và `Pressable` đó **nuốt cú chạm** của `Pressable` cha. Hậu quả: bấm vào không có phản hồi gì. Đây chính là lỗi đã làm các icon ở trang home không bấm được.

```tsx
// SAI: cú chạm bị nuốt, onPress không bao giờ chạy
<Pressable onPress={go}>
  <View className="bg-surface-muted active:bg-neutral-200">…</View>
</Pressable>

// ĐÚNG: đổi màu bằng trạng thái pressed của Pressable cha
<Pressable onPress={go}>
  {({ pressed }) => <View className={pressed ? 'bg-neutral-200' : 'bg-surface-muted'}>…</View>}
</Pressable>
```

`active:` đặt trực tiếp trên `Pressable` (hoặc qua `<Button>`) thì không sao.

---

## 3. Cơ chế bắt buộc (lint)

Luật nằm ở [eslint-rules/routeshare.js](../eslint-rules/routeshare.js) và [eslint.config.js](../eslint.config.js). Chạy bằng `npm run lint` hoặc `npx eslint <file>`. Lint-staged cũng tự chạy khi commit.

| Luật | Mức | Bắt lỗi gì | Hiện có |
|---|---|---|---|
| `routeshare/no-active-on-view` | **error**, chặn commit | `active:` trên `View` / `Text` (xem §2.4) | 0 |
| `routeshare/design-tokens` | warn | Mã hex, `bg-white`, `text-black`… | 185 |
| `no-restricted-imports` (`TouchableOpacity`) | warn | Import `TouchableOpacity` | 31 |
| `no-restricted-imports` (Apollo trong `app/`) | warn | Màn hình import `@apollo/client` | 9 |

Thư mục `src/components/icons/` không bị kiểm tra màu, vì logo thương hiệu phải giữ đúng màu gốc.

**Quy định với cảnh báo:**
1. **Không thêm cảnh báo mới.** File mới phải sạch cảnh báo.
2. **Sửa file nào thì dọn cảnh báo của file đó**, theo bảng ở §2.3.
3. Tổng số cảnh báo hiện là **229**. Con số này chỉ được giảm.

---

## 4. Kế hoạch đề xuất

Hạn nộp là tháng 3/2027 và nhóm có 4–5 người, nên **không** dành riêng một sprint để viết lại. Việc chuẩn hoá đi kèm với việc làm tính năng.

| Bước | Việc | Trạng thái |
|---|---|---|
| 1 | Lint bắt buộc theo quy định | ✅ Xong |
| 2 | Bổ sung `Screen`, `LoadingState`, `ErrorState`, mở rộng `ScreenHeader` / `Segmented`, chuyển 7 màn hình làm mẫu | ✅ Xong |
| 3 | Sửa 9 màn hình ở §1.2 theo thứ tự ưu tiên, mỗi màn một PR kèm test | ⏳ Làm dần |
| 4 | Ai đụng vào component nào thì thay `TouchableOpacity`, `ActivityIndicator`, class thẻ, `white`/`black` | ⏳ Làm dần |
| 5 | Chuyển mã hex của bản đồ sang token `map.*` | ⏳ Chưa bắt đầu |
| 6 | Khi số cảnh báo còn ít: nâng `design-tokens` và `TouchableOpacity` lên **error**, thêm CI chặn cảnh báo tăng | ⏳ Sau bước 4 |

Mỗi PR chỉ nên chứa một màn hình hoặc một tính năng, kèm test của nó, để dễ review và dễ quay lại nếu có lỗi.

### Checklist trước khi tạo PR

- [ ] Màn hình trong `app/` không import Apollo, không có nhiều `useState` / `useEffect` / `Alert`
- [ ] Logic nằm trong `src/hooks/use-*.ts`, tính toán thuần nằm trong `src/lib/`
- [ ] Dùng `Screen`, `ScreenHeader`, `Button`, `LoadingState`, `ErrorState`, `EmptyState`, `Card` thay vì tự dựng
- [ ] Không có mã hex, không có `bg-white` / `text-white`, không có `TouchableOpacity`, không có `active:` trên `View` / `Text`
- [ ] Mọi chữ hiển thị là tiếng Việt; lỗi backend đã được dịch, không hiện nguyên văn
- [ ] Vùng bấm tối thiểu 44×44, có `accessibilityLabel`
- [ ] `npx tsc --noEmit`, `npx eslint <file>` (không có cảnh báo mới) và test liên quan đều qua
- [ ] Đã thử trên Android thật hoặc emulator; nếu chưa thì ghi rõ trong PR
