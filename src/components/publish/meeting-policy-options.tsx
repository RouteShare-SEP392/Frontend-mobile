import React from 'react';
import { Pressable, Text, View } from 'react-native';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { meetingModeLabel } from '@/lib/booking-point-policy';

const options = [
  [
    'ALONG_ROUTE_V1',
    'Đón trả dọc tuyến',
    'Khách có thể chọn cả điểm đón và điểm trả trên tuyến của bạn.',
  ],
  [
    'ENDPOINTS_ONLY_V1',
    'Chỉ đi trọn tuyến',
    'Khách lên xe tại điểm xuất phát và xuống xe tại điểm đến.',
  ],
] as const;

export function MeetingPolicyOptions({ wizard: w }: { wizard: ReturnType<typeof usePublishTrip> }) {
  const fixed = w.waypoints.length > 0;
  return (
    <View className="gap-2 py-2">
      <Text className="font-bold text-ink">Hình thức đón trả khách</Text>
      {fixed || w.editingTrip ? (
        <View className="rounded-2xl bg-primary-soft p-3 gap-1">
          <Text className="text-primary font-semibold">
            {meetingModeLabel(w.bookingPointPolicy)}
          </Text>
          <Text className="text-ink">
            {w.editingTrip
              ? 'Chuyến đã đăng giữ nguyên hình thức đón trả.'
              : 'Khách chỉ được chọn điểm xuất phát, điểm nghỉ và điểm đến theo chiều xe chạy.'}
          </Text>
        </View>
      ) : (
        options.map(([value, title, help]) => {
          const checked = w.bookingPointPolicy === value;
          return (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityState={{ checked }}
              accessibilityLabel={title}
              accessibilityHint={help}
              disabled={w.isSubmitting || w.previewLoading}
              onPress={() => w.setNoRestPolicy(value)}
              className={`rounded-2xl border p-3 flex-row items-start gap-3 ${checked ? 'border-primary bg-primary-soft' : 'border-border bg-surface'}`}
            >
              <View
                className={`mt-1 h-5 w-5 items-center justify-center rounded-full border ${checked ? 'bg-primary border-primary' : 'border-border'}`}
              >
                {checked && (
                  <Text allowFontScaling={false} className="text-on-primary text-xs font-bold">
                    ✓
                  </Text>
                )}
              </View>
              <View className="flex-1 gap-1">
                <Text className="font-semibold text-ink">{title}</Text>
                <Text className="text-sm text-muted">{help}</Text>
              </View>
            </Pressable>
          );
        })
      )}
    </View>
  );
}
