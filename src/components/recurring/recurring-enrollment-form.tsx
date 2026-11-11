import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import type { EnrollmentMode, RecurringScope } from '@/types/recurring-enrollment';
import { recurringWeekdays } from '@/lib/recurring-enrollment-labels';
interface Props {
  initialScope: RecurringScope;
  availableWeekdays: number[];
  onSubmit: (value: { mode: EnrollmentMode; scope: RecurringScope }) => Promise<unknown>;
  busy: boolean;
  renewal?: boolean;
}
export function RecurringEnrollmentForm({
  initialScope,
  availableWeekdays,
  onSubmit,
  busy,
  renewal = false,
}: Props) {
  const [scope, setScope] = useState(initialScope),
    [mode, setMode] = useState<EnrollmentMode>('REMIND_TO_BOOK'),
    [consent, setConsent] = useState(false),
    [error, setError] = useState<string | null>(null);
  const submit = async () => {
    if (busy || !consent) return;
    if (
      !scope.weekdays.length ||
      ![scope.pickupWindowStart, scope.pickupWindowEnd].every((v) =>
        /^([01]\d|2[0-3]):[0-5]\d$/.test(v),
      ) ||
      !/^\d+(?:\.\d{1,2})?$/.test(scope.maxCostPerKm) ||
      Number(scope.maxCostPerKm) <= 0
    ) {
      setError('Chọn thứ, nhập giờ HH:mm và đơn giá tối đa lớn hơn 0.');
      return;
    }
    setError(null);
    await onSubmit({ mode, scope: { ...scope, weekdays: [...scope.weekdays].sort() } });
  };
  return (
    <View className="gap-3">
      <Text className="font-bold">
        {scope.pickupLabel} → {scope.dropoffLabel} · {scope.seatsBooked} chỗ
      </Text>
      <Text>Chọn thứ khởi hành của tài xế</Text>
      <View className="flex-row flex-wrap gap-2">
        {availableWeekdays.map((day) => (
          <Pressable
            key={day}
            disabled={busy}
            accessibilityRole="checkbox"
            accessibilityLabel={recurringWeekdays[day]}
            accessibilityState={{ checked: scope.weekdays.includes(day) }}
            className="min-w-11 min-h-11 p-3 border rounded-xl"
            onPress={() =>
              setScope((s) => ({
                ...s,
                weekdays: s.weekdays.includes(day)
                  ? s.weekdays.filter((d) => d !== day)
                  : [...s.weekdays, day],
              }))
            }
          >
            <Text>
              {scope.weekdays.includes(day) ? '✓ ' : ''}
              {recurringWeekdays[day]}
            </Text>
          </Pressable>
        ))}
      </View>
      <Text>Khoảng giờ đón chấp nhận (giờ Việt Nam; có thể qua nửa đêm)</Text>
      <View className="flex-row gap-3">
        <TextInput
          editable={!busy}
          accessibilityLabel="Giờ đón từ"
          value={scope.pickupWindowStart}
          onChangeText={(v) => setScope((s) => ({ ...s, pickupWindowStart: v }))}
          className="flex-1 border rounded-xl p-3"
        />
        <TextInput
          editable={!busy}
          accessibilityLabel="Giờ đón đến"
          value={scope.pickupWindowEnd}
          onChangeText={(v) => setScope((s) => ({ ...s, pickupWindowEnd: v }))}
          className="flex-1 border rounded-xl p-3"
        />
      </View>
      <Text>Đơn giá chia sẻ tối đa (đồng/km, chưa chia theo số khách thực đi)</Text>
      <TextInput
        editable={!busy}
        accessibilityLabel="Đơn giá tối đa"
        keyboardType="decimal-pad"
        value={scope.maxCostPerKm}
        onChangeText={(v) => setScope((s) => ({ ...s, maxCostPerKm: v }))}
        className="border rounded-xl p-3"
      />
      {!renewal && <Text>Chế độ sau khi tài xế duyệt một lần</Text>}
      {!renewal &&
        (['REMIND_TO_BOOK', 'AUTO_BOOK'] as const).map((value) => (
          <Pressable
            key={value}
            disabled={busy}
            accessibilityRole="radio"
            accessibilityState={{ selected: mode === value }}
            onPress={() => setMode(value)}
            className="min-h-11 p-3 border rounded-xl"
          >
            <Text>
              {mode === value ? '● ' : '○ '}
              {value === 'AUTO_BOOK'
                ? 'Follow: tự đặt và xác nhận khi đủ điều kiện'
                : 'Nhắc sớm: tôi tự xác nhận từng ngày'}
            </Text>
          </Pressable>
        ))}
      <Text>
        Chỉ áp dụng cho chuyến mới được đăng trong phạm vi trên; không đảm bảo luôn có ghế hoặc giá
        cuối cùng. Dừng đăng ký không hủy các đặt chỗ hiện có.
      </Text>
      <Pressable
        disabled={busy}
        accessibilityRole="checkbox"
        accessibilityLabel="Tôi đồng ý đăng ký định kỳ trong phạm vi trên"
        accessibilityState={{ checked: consent }}
        className="min-h-11 p-3"
        onPress={() => setConsent((v) => !v)}
      >
        <Text>{consent ? '☑' : '☐'} Tôi đồng ý đăng ký định kỳ trong phạm vi trên</Text>
      </Pressable>
      {error && <Text className="text-red-700">{error}</Text>}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={renewal ? 'Xác nhận phạm vi mới' : 'Gửi đăng ký định kỳ'}
        disabled={!consent || busy}
        onPress={() => void submit()}
        className={`min-h-12 p-4 rounded-xl ${consent && !busy ? 'bg-brand-700' : 'bg-gray-300'}`}
      >
        <Text className="text-white font-bold">
          {renewal ? 'Xác nhận phạm vi mới' : 'Gửi đăng ký định kỳ'}
        </Text>
      </Pressable>
    </View>
  );
}
