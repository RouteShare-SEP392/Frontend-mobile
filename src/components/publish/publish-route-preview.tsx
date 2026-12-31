import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import { MAP_SHEET_RATIOS } from '@/lib/map-viewport';
import { parseAllowedArea } from '@/lib/route-proximity';
import React, { useMemo, useEffect, useRef, useState } from 'react';
import type BottomSheet from '@gorhom/bottom-sheet';
import { Pressable, StyleSheet, Text, ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { RouteMap } from '@/components/map/route-map';
import { MapSheetLayout } from '@/components/map/map-sheet-layout';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { PublishStepHeader } from './publish-step-header';
import { MeetingPolicyOptions } from './meeting-policy-options';
import { PublishWaypointEditor } from './publish-waypoint-editor';
import { PublishCostFields } from './publish-cost-fields';
import { PublishItinerarySummary } from './publish-itinerary-summary';
import { colors } from '@/theme/colors';
export function PublishRoutePreview({ wizard: w }: { wizard: ReturnType<typeof usePublishTrip> }) {
  const [mapHeight, setMapHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const panelRatios = useMemo(() => {
    if (w.baseline.isConfirmed || !mapHeight || !contentHeight) return MAP_SHEET_RATIOS;
    // Keep the shared collapsed/expanded positions; fit the confirmation panel to its text.
    return [0.14, Math.min(0.89, Math.max(0.15, (contentHeight + 28) / mapHeight)), 0.9];
  }, [w.baseline.isConfirmed, mapHeight, contentHeight]);
  const sheetRef = useRef<BottomSheet>(null);
  const lastStep = useRef(w.currentStep);
  useEffect(() => {
    if (!w.baseline.isConfirmed && contentHeight > 0) sheetRef.current?.snapToIndex(1);
  }, [panelRatios, w.baseline.isConfirmed, contentHeight]);
  useEffect(() => {
    if (lastStep.current !== w.currentStep) {
      sheetRef.current?.snapToIndex(1);
      lastStep.current = w.currentStep;
    }
  }, [w.currentStep]);
  const pricing = w.currentStep === 4;
  const rawArea = w.baseline.baseline?.allowedAreaGeoJson;
  const allowedArea = useMemo(() => {
    if (pricing || !rawArea) return undefined;
    try {
      return parseAllowedArea(rawArea);
    } catch {
      return undefined;
    }
  }, [pricing, rawArea]);
  // Never pair a new waypoint list with geometry from the previous preview.
  const data = w.baseline.isConfirmed
    ? w.isRouteCurrent
      ? w.routeData
      : null
    : w.baseline.baseline?.route;
  const markers = useMemo(
    () =>
      w.waypoints.map((p, i) => ({
        id: p.id,
        ...p.location,
        color: colors.warning,
        role: 'waypoint' as const,
        variant: 'rest-dot' as const,
        hideRestConnector: true,
        title: p.location.label,
        detail:
          w.isRouteCurrent && w.schedule.stops[i + 1] && !w.schedule.waypointErrors[i]
            ? stopTime(w.schedule.stops[i + 1])
            : undefined,
        label: String(i + 1),
      })),
    [w.waypoints, w.isRouteCurrent, w.schedule.stops, w.schedule.waypointErrors],
  );
  const route = useMemo(
    () =>
      data
        ? {
            polyline: data.points,
            distanceMeters: data.distanceMeters,
            durationSeconds: data.durationSeconds,
          }
        : { polyline: [], distanceMeters: 0, durationSeconds: 0 },
    [data],
  );
  if (!w.origin || !w.destination) return null;
  const costValid =
    Number.isFinite(w.costPerKm) &&
    w.settings &&
    w.costPerKm >= w.settings.minCostPerKm &&
    w.costPerKm <= w.settings.maxCostPerKm;
  const valid =
    w.settingsReady &&
    w.isRouteCurrent &&
    w.schedule.isValid &&
    w.baseline.isConfirmed &&
    !w.previewLoading;
  const disabled =
    w.baseline.busy ||
    !w.settingsReady ||
    (w.baseline.isConfirmed && !valid) ||
    (pricing && !costValid);
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <PublishStepHeader step={w.currentStep} onBack={() => w.setCurrentStep(pricing ? 3 : 2)} />
      <View
        cssInterop={false}
        style={styles.map}
        onLayout={(event) => setMapHeight(event.nativeEvent.layout.height)}
      >
        <MapSheetLayout
          ratios={panelRatios}
          sheetRef={sheetRef}
          topInset={76}
          renderMap={(frame) => (
            <RouteMap
              itineraryMarkers
              height={frame.height}
              controlsTopInset={8}
              origin={w.origin ?? undefined}
              destination={w.destination ?? undefined}
              waypointMarkers={markers}
              route={route}
              allowedArea={allowedArea}
              fitPadding={frame.padding}
              allowFullscreen={false}
              mapVariant="preview"
            />
          )}
        >
          <BottomSheetScrollView
            contentContainerStyle={[styles.panel, pricing && styles.pricingPanel]}
            onContentSizeChange={(_width, height) => {
              if (!w.baseline.isConfirmed) setContentHeight(height);
            }}
            keyboardShouldPersistTaps="handled"
          >
            <Text cssInterop={false} style={styles.title}>
              {pricing ? 'Kiểm tra lộ trình & chốt đơn giá' : 'Lộ trình & điểm dừng'}
            </Text>
            {data && (
              <Text cssInterop={false} style={styles.hint}>
                {data.distanceKm.toFixed(1)} km · {data.durationMinutes} phút di chuyển
              </Text>
            )}
            {!w.baseline.isConfirmed && (
              <Text cssInterop={false} style={styles.hint}>
                Xác nhận tuyến A → B này trước khi thêm điểm dừng.{' '}
                {w.baseline.baseline?.maxWaypointDistanceMeters === 0
                  ? 'Điểm dừng không bị giới hạn khoảng cách đến tuyến.'
                  : `Điểm dừng cách tuyến tối đa ${(w.baseline.baseline?.maxWaypointDistanceMeters ?? 1000) / 1000} km.`}
              </Text>
            )}
            {w.baseline.isConfirmed &&
              (pricing ? (
                <>
                  <PublishItinerarySummary wizard={w} />
                  <PublishCostFields wizard={w} />
                </>
              ) : (
                <>
                  <PublishWaypointEditor wizard={w} />
                  <MeetingPolicyOptions wizard={w} />
                </>
              ))}
            {w.submissionError && (
              <Text cssInterop={false} style={styles.error}>
                {w.submissionError}
              </Text>
            )}
            <Pressable
              cssInterop={false}
              accessibilityRole="button"
              accessibilityLabel={
                !w.baseline.isConfirmed
                  ? 'Xác nhận tuyến'
                  : pricing
                    ? 'Tiếp tục đến xác nhận đăng'
                    : 'Tiếp tục đến lộ trình và chi phí'
              }
              disabled={Boolean(disabled)}
              style={[styles.button, disabled && styles.disabled]}
              onPress={() => {
                if (!w.baseline.isConfirmed) void w.confirmBaselineAndGoToStep3();
                else w.setCurrentStep(pricing ? 5 : 4);
              }}
            >
              {w.baseline.busy ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text cssInterop={false} style={styles.buttonText}>
                  {!w.baseline.isConfirmed ? 'Xác nhận tuyến' : 'Tiếp tục'}
                </Text>
              )}
            </Pressable>
          </BottomSheetScrollView>
        </MapSheetLayout>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  map: { flex: 1 },
  panel: { padding: 16, paddingBottom: 24, gap: 14 },
  pricingPanel: { paddingTop: 22, paddingBottom: 40, gap: 20 },
  title: { color: colors.text, fontSize: 17, fontWeight: '700' },
  hint: { color: colors.textSecondary, fontSize: 12 },
  error: { color: colors.danger },
  button: {
    minHeight: 48,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { backgroundColor: colors.borderStrong },
  buttonText: { color: colors.white, fontWeight: '700' },
});

function stopTime(stop: { arrivalIso: string; departureIso: string }) {
  const minutes = Math.round((Date.parse(stop.departureIso) - Date.parse(stop.arrivalIso)) / 60000);
  return (
    'Đến ' +
    formatVietnamTimestamp(stop.arrivalIso) +
    (minutes > 0 ? ' · Dừng ' + minutes + ' phút' : '')
  );
}
