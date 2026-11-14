import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type {
  RecurringCancellationPreview,
  RecurringCancellationResult,
} from '@/types/recurring-enrollment';
import { recurringLocalDate } from '@/lib/recurring-enrollment-labels';
interface Props {
  preview: RecurringCancellationPreview;
  onSubmit: (ids: string[]) => Promise<unknown>;
  busy: boolean;
  result: RecurringCancellationResult | null;
}
export function RecurringCancellationReview({ preview, onSubmit, busy, result }: Props) {
  const [selected, setSelected] = useState<string[]>([]);
  if (result)
    return (
      <View className="gap-3">
        <Text className="font-bold">
          {result.stopped ? 'Đã dừng đăng ký định kỳ.' : 'Vui lòng kiểm tra trạng thái đăng ký.'}
        </Text>
        {result.outcomes.map((item) => (
          <Text key={item.bookingId}>
            {recurringLocalDate(
              preview.bookings.find((b) => b.bookingId === item.bookingId)?.localDate ?? '',
            )}
            :{' '}
            {item.state === 'CANCELLED'
              ? 'Đã hủy'
              : item.state === 'PRESERVED'
                ? 'Giữ nguyên'
                : 'Chưa xác định'}
            {item.reason ? ` · ${item.reason}` : ''}
          </Text>
        ))}
      </View>
    );
  return (
    <View className="gap-3">
      <Text className="font-bold">Chọn đúng các chuyến muốn hủy</Text>
      <Text>
        Đăng ký định kỳ sẽ dừng trước. Booking không chọn và booking không còn đủ điều kiện hủy sẽ
        được giữ nguyên.
      </Text>
      {!preview.bookings.length && (
        <Text>Không có đặt chỗ để hủy. Bạn vẫn có thể chọn dừng đăng ký riêng.</Text>
      )}
      {preview.bookings.map((item) => (
        <Pressable
          key={item.bookingId}
          accessibilityRole="checkbox"
          accessibilityLabel={`Hủy ngày ${recurringLocalDate(item.localDate)}`}
          accessibilityState={{
            checked: selected.includes(item.bookingId),
            disabled: busy || !item.eligible,
          }}
          disabled={busy || !item.eligible}
          className="min-h-11 p-3 border border-border rounded-xl bg-surface"
          onPress={() =>
            setSelected((list) =>
              list.includes(item.bookingId)
                ? list.filter((id) => id !== item.bookingId)
                : [...list, item.bookingId],
            )
          }
        >
          <Text className="text-ink">
            {selected.includes(item.bookingId) ? '☑' : '☐'} {recurringLocalDate(item.localDate)}
            {item.reason ? ` · ${item.reason}` : ''}
          </Text>
        </Pressable>
      ))}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dừng và hủy các chuyến đã chọn"
        disabled={busy || !selected.length}
        className="min-h-12 p-4 rounded-xl bg-danger"
        onPress={() => void onSubmit([...selected])}
      >
        <Text className="text-on-primary font-bold">Dừng và hủy các chuyến đã chọn</Text>
      </Pressable>
    </View>
  );
}
