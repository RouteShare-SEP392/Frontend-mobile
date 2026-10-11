import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { RouteMap } from '@/components/map/route-map';
import { MapSheetLayout } from '@/components/map/map-sheet-layout';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { colors } from '@/theme/colors';

interface Props {
  wizard: ReturnType<typeof usePublishTrip>;
}
const RATES = [800, 1000, 1200, 1500, 2000];
export function PublishRoutePreview({ wizard: w }: Props) {
  const inset = useSafeAreaInsets();
  const waypointMarkers = useMemo(
    () =>
      w.waypoints.map((p, index) => ({
        id: p.id,
        ...p.location,
        color: colors.warning,
        role: 'waypoint' as const,
        label: String(index + 1),
        title: `Điểm dừng nghỉ ${index + 1}`,
      })),
    [w.waypoints],
  );
  const route = useMemo(
    () =>
      w.routeData
        ? {
            polyline: w.routeData.points,
            distanceMeters: w.routeData.distanceMeters,
            durationSeconds: w.routeData.durationSeconds,
          }
        : undefined,
    [w.routeData],
  );
  if (!w.origin || !w.destination || !route) return null;
  return (
    <MapSheetLayout
      topInset={inset.top + 88}
      renderMap={(frame) => (
        <RouteMap
          height={frame.height}
          originRoleLabel="Xuất phát"
          waypointMarkers={waypointMarkers}
          origin={w.origin ?? undefined}
          destination={w.destination ?? undefined}
          route={route}
          fitPadding={frame.padding}
          showDetailTags={false}
          allowFullscreen={false}
          mapVariant="preview"
        />
      )}
      overlay={
        <View cssInterop={false} style={[styles.header, { top: inset.top + 8 }]}>
          <Pressable
            cssInterop={false}
            onPress={() => w.setCurrentStep(2)}
            accessibilityLabel="Sửa lộ trình"
          >
            <Text cssInterop={false} style={styles.title}>
              ‹ Đăng chuyến đi
            </Text>
          </Pressable>
          <Text cssInterop={false} style={styles.hint}>
            Bước 3/4: Chi phí san sẻ
          </Text>
        </View>
      }
    >
      <BottomSheetScrollView
        contentContainerStyle={[styles.panel, { paddingBottom: inset.bottom + 24 }]}
      >
        <Text cssInterop={false} style={styles.title}>
          Lộ trình & chi phí san sẻ
        </Text>
        <Text cssInterop={false} style={styles.hint}>
          {w.origin.label} → {w.destination.label}
        </Text>
        <Text cssInterop={false} style={styles.title}>
          {w.routeData?.distanceKm.toFixed(1)} km · khoảng {w.routeData?.durationMinutes} phút
        </Text>
        {w.waypoints.map((p, index) => (
          <Text cssInterop={false} key={p.id} style={styles.hint}>
            {index + 1}. {p.location.label}
          </Text>
        ))}
        <Text cssInterop={false} style={styles.title}>
          Đơn giá xăng xe san sẻ / km
        </Text>
        <View cssInterop={false} style={styles.rates}>
          {Array.from(
            new Set([
              ...(w.settings ? [w.settings.minCostPerKm, w.settings.maxCostPerKm] : []),
              ...RATES.filter(
                (rate) =>
                  !w.settings ||
                  (rate >= w.settings.minCostPerKm && rate <= w.settings.maxCostPerKm),
              ),
            ]),
          )
            .sort((a, b) => a - b)
            .map((rate) => (
              <Pressable
                cssInterop={false}
                key={rate}
                accessibilityLabel={`Đơn giá ${rate} đồng mỗi km`}
                onPress={() => w.setCostPerKm(rate)}
                style={[styles.rate, rate === w.costPerKm && styles.selected]}
              >
                <Text cssInterop={false} style={styles.hint}>
                  {rate.toLocaleString('vi-VN')} đ
                </Text>
              </Pressable>
            ))}
        </View>
        <Text cssInterop={false} style={styles.hint}>
          Mức giá cho phép: {w.settings?.minCostPerKm.toLocaleString('vi-VN')}đ –{' '}
          {w.settings?.maxCostPerKm.toLocaleString('vi-VN')}đ / km.
        </Text>
        <Text cssInterop={false} style={styles.title}>
          Giá vé dự kiến mỗi ghế: ~{w.estimatedFareTotal.toLocaleString('vi-VN')} đ
        </Text>
        <Pressable cssInterop={false} style={styles.button} onPress={() => w.setCurrentStep(4)}>
          <Text cssInterop={false} style={styles.buttonText}>
            Tiếp: Chọn giờ xuất phát →
          </Text>
        </Pressable>
        <Pressable cssInterop={false} style={styles.rate} onPress={() => w.setCurrentStep(2)}>
          <Text cssInterop={false} style={styles.hint}>
            Quay lại chọn địa điểm
          </Text>
        </Pressable>
      </BottomSheetScrollView>
    </MapSheetLayout>
  );
}
const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    left: 16,
    right: 16,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 12,
    gap: 4,
  },
  panel: { padding: 20, gap: 16 },
  title: { color: colors.text, fontSize: 15, fontWeight: '700' },
  hint: { color: colors.textSecondary, fontSize: 12 },
  rates: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  rate: { padding: 12, borderRadius: 12, backgroundColor: colors.surfaceMuted },
  selected: { backgroundColor: colors.primarySoft, borderWidth: 1, borderColor: colors.primary },
  button: { padding: 16, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center' },
  buttonText: { color: colors.white, fontWeight: '700' },
});
