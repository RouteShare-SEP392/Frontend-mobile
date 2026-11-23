import { useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Check, Clock3 } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { EnrollmentModeIcon } from './enrollment-mode-icon';
import type { EnrollmentMode, RecurringScope } from '@/types/recurring-enrollment';
import { recurringWeekdays } from '@/lib/recurring-enrollment-labels';
import { formatVndRate } from '@/lib/cost-estimate';
interface Props {
  initialScope: RecurringScope;
  availableWeekdays: number[];
  onSubmit: (value: { mode: EnrollmentMode; scope: RecurringScope }) => Promise<unknown>;
  busy: boolean;
  renewal?: boolean;
  initialMode?: EnrollmentMode;
  editing?: boolean;
}
export function RecurringEnrollmentForm({
  initialScope,
  availableWeekdays,
  onSubmit,
  busy,
  renewal = false,
  initialMode = 'REMIND_TO_BOOK',
  editing = false,
}: Props) {
  const { width, fontScale } = useWindowDimensions();
  const stackMetrics = width / fontScale < 355;
  const [scope, setScope] = useState(initialScope),
    [mode, setMode] = useState<EnrollmentMode>(initialMode),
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
      setError(
        scope.weekdays.length
          ? 'Không tải được giờ hoặc đơn giá của lịch.'
          : 'Chọn ít nhất một ngày.',
      );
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
            className={`min-w-14 min-h-11 flex-1 items-center justify-center rounded-xl border px-2 py-2 ${scope.weekdays.includes(day) ? 'border-indigo-700 bg-indigo-700' : 'border-indigo-100 bg-indigo-50'}`}
            onPress={() =>
              setScope((s) => ({
                ...s,
                weekdays: s.weekdays.includes(day)
                  ? s.weekdays.filter((d) => d !== day)
                  : [...s.weekdays, day],
              }))
            }
          >
            <Text
              className={
                scope.weekdays.includes(day)
                  ? 'font-semibold text-on-primary'
                  : 'font-semibold text-indigo-700'
              }
            >
              {recurringWeekdays[day]}
            </Text>
          </Pressable>
        ))}
      </View>
      <View className={`gap-3 rounded-xl bg-gray-50 px-3 py-2 ${stackMetrics ? '' : 'flex-row'}`}>
        <View className="flex-1 gap-1">
          <Text className="text-xs text-muted">Giờ đón dự kiến</Text>
          <View className="flex-row items-center gap-1.5">
            <Clock3 size={16} color={colors.primary} />
            <Text className="min-w-0 shrink font-semibold text-ink">
              {scope.pickupWindowStart === scope.pickupWindowEnd
                ? scope.pickupWindowStart
                : `${scope.pickupWindowStart} – ${scope.pickupWindowEnd}`}
            </Text>
          </View>
        </View>
        <View className={`flex-1 gap-1 ${stackMetrics ? '' : 'items-end'}`}>
          <Text className="text-xs text-muted">Đơn giá tài xế</Text>
          <Text className="font-semibold text-ink">
            {formatVndRate(Number(scope.maxCostPerKm))}/km
          </Text>
        </View>
      </View>
      {!renewal && <Text>Chế độ sau khi tài xế duyệt một lần</Text>}
      {!renewal &&
        (['AUTO_BOOK', 'REMIND_TO_BOOK'] as const).map((value) => (
          <Pressable
            key={value}
            disabled={busy}
            accessibilityRole="radio"
            accessibilityState={{ checked: mode === value }}
            onPress={() => setMode(value)}
            className={`min-h-12 flex-row items-center gap-2 rounded-xl border-2 p-3 ${mode === value ? 'border-primary' : 'border-border'}`}
          >
            <EnrollmentModeIcon automatic={value === 'AUTO_BOOK'} />
            <Text className="min-w-0 flex-1 font-semibold text-ink">
              {value === 'AUTO_BOOK' ? 'Tự đặt khi đủ điều kiện' : 'Nhắc để tôi tự đặt'}
            </Text>
            {mode === value && <Check size={18} color={colors.primary} />}
          </Pressable>
        ))}
      <Text>
        {mode === 'AUTO_BOOK'
          ? 'Sau khi được duyệt, hệ thống tự đặt chuyến đã mở và chuyến mới nếu đúng lịch, đủ chỗ và không trùng chuyến.'
          : 'Bạn tự xác nhận khi nhận lời mời cho chuyến mới.'}
      </Text>
      <Pressable
        disabled={busy}
        accessibilityRole="checkbox"
        accessibilityLabel="Tôi đồng ý đăng ký định kỳ trong phạm vi trên"
        accessibilityState={{ checked: consent }}
        className="min-h-11 p-3"
        onPress={() => setConsent((v) => !v)}
      >
        <Text className="text-ink">
          {consent ? '☑' : '☐'} Tôi đồng ý đăng ký định kỳ trong phạm vi trên
        </Text>
      </Pressable>
      {error && <Text className="text-danger">{error}</Text>}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          renewal ? 'Xác nhận phạm vi mới' : editing ? 'Cập nhật yêu cầu' : 'Gửi đăng ký định kỳ'
        }
        disabled={!consent || busy || !scope.weekdays.length}
        onPress={() => void submit()}
        className={`min-h-12 items-center justify-center rounded-xl px-4 ${consent && !busy && scope.weekdays.length ? 'bg-primary' : 'bg-border-strong'}`}
      >
        <Text className="text-on-primary font-bold">
          {renewal ? 'Xác nhận phạm vi mới' : editing ? 'Cập nhật yêu cầu' : 'Gửi đăng ký định kỳ'}
        </Text>
      </Pressable>
    </View>
  );
}
