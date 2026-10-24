import React from 'react';
import { Text, View, Pressable } from 'react-native';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import type { ActiveTripView } from '@/types/active-trip';
import {
  activeTime,
  groupMilestones,
  currentVehiclePosition,
} from '@/lib/active-trip-presentation';
import { DriverRequestSection } from '@/components/booking/driver-request-section';
export function ActiveTripSheet({
  view,
  now,
  onRefresh,
}: {
  view: ActiveTripView;
  now: number;
  onRefresh: () => Promise<unknown>;
}) {
  const [showRequests, setShowRequests] = React.useState(false);
  const fresh =
    !!currentVehiclePosition(view.position, view.gpsMaxAgeSeconds, now) &&
    view.positionQuality === 'USABLE';
  const next = view.milestones[0];
  return (
    <BottomSheetScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Text className="text-xl font-bold text-ink">
        {view.role === 'DRIVER' ? 'Chuyến đang diễn ra' : 'Xe đang tới đón bạn'}
      </Text>
      <Text className="text-xs text-amber-800 mt-2">
        Bản kiểm thử: xác nhận đón/trả và kết thúc sẽ có trong bước tiếp theo.
      </Text>
      {!fresh && (
        <Text className="text-amber-800 mt-3">
          {view.positionQuality === 'OFF_ROUTE'
            ? 'Xe đang ngoài tuyến dự kiến.'
            : 'Vị trí xe chưa cập nhật.'}{' '}
          Giờ xe tới đang cập nhật.
        </Text>
      )}
      {view.position && (
        <Text className="text-xs text-muted mt-1">
          Cập nhật lúc {activeTime(view.position.sampledAt)}
        </Text>
      )}
      {next && (
        <View className="bg-brand-50 rounded-2xl p-4 mt-4">
          <Text className="font-bold text-brand-700">
            Điểm tiếp theo ·{' '}
            {next.type === 'PICKUP'
              ? 'Đón khách'
              : next.type === 'DROPOFF'
                ? 'Trả khách'
                : next.type === 'REST'
                  ? 'Nghỉ'
                  : 'Điểm đến'}
          </Text>
          <Text className="text-ink mt-1">{next.label}</Text>
          {!!next.appointment && (
            <Text className="mt-1">Giờ hẹn: {activeTime(next.appointment)}</Text>
          )}
          <Text>Xe dự kiến tới: {fresh ? activeTime(next.eta) : 'Đang cập nhật'}</Text>
          {fresh && view.distanceToNextMeters != null && (
            <Text>{(view.distanceToNextMeters / 1000).toFixed(1)} km</Text>
          )}
        </View>
      )}
      {view.role === 'DRIVER' && (
        <Pressable
          accessibilityRole="button"
          onPress={() => setShowRequests((v) => !v)}
          className="min-h-11 flex-row items-center gap-2 mt-4"
        >
          <Text className="font-bold text-ink">Yêu cầu chờ duyệt</Text>
          <View className="rounded-full bg-red-600 px-2 py-1">
            <Text className="text-white font-bold">{view.pendingCount}</Text>
          </View>
        </Pressable>
      )}
      {showRequests &&
        view.role === 'DRIVER' &&
        (fresh ? (
          <DriverRequestSection
            tripId={view.tripId}
            pendingCount={view.pendingCount}
            onChanged={onRefresh}
          />
        ) : (
          <Text className="text-amber-800">Cần cập nhật vị trí xe trước khi duyệt.</Text>
        ))}
      <Text className="font-bold text-ink mt-5 mb-2">Các điểm tiếp theo</Text>
      {groupMilestones(view.milestones).map((g) => (
        <View key={g.id} className="border-b border-gray-100 py-3">
          {g.items.map((m) => (
            <View key={m.id} className="mb-2">
              <Text className="font-semibold text-ink">
                {m.type === 'PICKUP'
                  ? 'Đón'
                  : m.type === 'DROPOFF'
                    ? 'Trả'
                    : m.type === 'REST'
                      ? 'Nghỉ'
                      : 'Đến'}{' '}
                · {m.label}
              </Text>
              {m.passengerName && (
                <Text>
                  {m.passengerName} · {m.seats} chỗ
                </Text>
              )}
              {m.appointment && (
                <Text className="text-muted">
                  Hẹn {activeTime(m.appointment)} · Xe tới{' '}
                  {fresh ? activeTime(m.eta) : 'Đang cập nhật'}
                </Text>
              )}
            </View>
          ))}
        </View>
      ))}
    </BottomSheetScrollView>
  );
}
