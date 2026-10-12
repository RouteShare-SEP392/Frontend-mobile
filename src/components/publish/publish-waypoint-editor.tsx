import { useWaypointPolicyRefresh } from '@/hooks/use-waypoint-map-picker';
import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, TextInput, Modal, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePublishLocationPicker } from '@/hooks/use-publish-location-picker';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { LocationSuggestionList } from '@/components/search/location-suggestion-list';
import { PickerContent } from '@/components/map/map-picker-modal.shared';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PublishWaypointList } from './publish-waypoint-list';
import { PublishScheduleWaypointRow } from './publish-schedule-waypoint-row';
import { StopDeparturePicker } from './stop-departure-picker';
import { colors } from '@/theme/colors';
export function PublishWaypointEditor({
  wizard: w,
}: {
  wizard: ReturnType<typeof usePublishTrip>;
}) {
  const loc = usePublishLocationPicker(w),
    [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedIndex = w.waypoints.findIndex((p) => p.id === selectedId),
    selected = w.waypoints[selectedIndex],
    stop = w.schedule.stops[selectedIndex + 1];
  const confirm = useCallback(
    (iso?: string) => {
      if (selectedId) w.setWaypointDeparture(selectedId, iso);
      setSelectedId(null);
    },
    [selectedId, w],
  );
  const refreshPolicy = w.baseline.refreshPolicy,
    confirmed = w.baseline.isConfirmed;
  useWaypointPolicyRefresh(loc.isMapOpen, confirmed, refreshPolicy);
  const editingId =
    typeof loc.editingTarget === 'object' && loc.editingTarget
      ? loc.editingTarget.waypointId
      : null;
  const context = useMemo(
    () =>
      w.baseline.baseline
        ? {
            pinLabel: String(
              editingId
                ? w.waypoints.findIndex((p) => p.id === editingId) + 1
                : w.waypoints.length + 1,
            ),
            baselineRouteId: w.baseline.baseline.baselineRouteId,
            points: w.baseline.baseline.route.points,
            allowedAreaGeoJson: w.baseline.baseline.allowedAreaGeoJson,
            maxWaypointDistanceMeters: w.baseline.baseline.maxWaypointDistanceMeters,
            markers: [
              ...(w.origin
                ? [{ ...w.origin, role: 'origin' as const, color: colors.primary, label: 'A' }]
                : []),
              ...(w.destination
                ? [
                    {
                      ...w.destination,
                      role: 'destination' as const,
                      color: colors.danger,
                      label: 'B',
                    },
                  ]
                : []),
              ...w.waypoints.map((p, i) => ({
                ...p.location,
                id: p.id,
                role: 'waypoint' as const,
                color: colors.warning,
                label: String(i + 1),
              })),
            ],
          }
        : undefined,
    [w.baseline.baseline, w.origin, w.destination, w.waypoints, editingId],
  );
  return (
    <View cssInterop={false} style={styles.root}>
      <PublishWaypointList
        waypoints={w.waypoints}
        onAdd={loc.addWaypointLocation}
        onEdit={loc.editWaypoint}
        onRemove={w.removeWaypoint}
        onMove={w.moveWaypoint}
        disabled={!w.canAddWaypoints}
        renderDetails={(p, i) => {
          const s = w.schedule.stops[i + 1];
          return s && w.isRouteCurrent ? (
            <PublishScheduleWaypointRow
              hideLabel
              key={p.id}
              id={p.id}
              label={p.location.label}
              index={i}
              arrivalIso={s.arrivalIso}
              departureIso={s.departureIso}
              error={w.schedule.waypointErrors[i]}
              disabled={!w.settingsReady || !w.canAddWaypoints}
              onEdit={setSelectedId}
            />
          ) : null;
        }}
      />
      {w.previewLoading && <Text cssInterop={false}>Đang cập nhật tuyến và giờ đến...</Text>}
      {w.settingsError && (
        <Text cssInterop={false} style={styles.error}>
          {w.settingsError}
        </Text>
      )}
      {w.submissionError && (
        <Text cssInterop={false} style={styles.error}>
          {w.submissionError}
        </Text>
      )}
      {!w.isRouteCurrent && !w.previewLoading && w.baseline.isConfirmed && (
        <Pressable cssInterop={false} onPress={w.recomputeRoute}>
          <Text cssInterop={false}>Thử lại tuyến qua điểm nghỉ</Text>
        </Pressable>
      )}
      <Modal
        visible={loc.isEditing && w.baseline.isConfirmed}
        animationType="none"
        onRequestClose={loc.stopEditing}
      >
        {loc.isMapOpen && context ? (
          <GestureHandlerRootView style={styles.root}>
            <PickerContent
              title="Chọn điểm nghỉ gần tuyến"
              initialLocation={loc.initialLocation ?? undefined}
              routeContext={context}
              routeBusy={!w.canAddWaypoints || w.baseline.busy}
              routeError={w.baseline.error ?? w.settingsError ?? undefined}
              onClose={loc.closeMap}
              onConfirm={loc.confirmMapLocation}
            />
          </GestureHandlerRootView>
        ) : (
          <SafeAreaView style={styles.root}>
            <Pressable cssInterop={false} onPress={loc.stopEditing} style={styles.button}>
              <Text cssInterop={false}>‹ Quay lại</Text>
            </Pressable>
            <TextInput
              cssInterop={false}
              autoFocus
              value={loc.query}
              onChangeText={loc.setQuery}
              placeholder="Tìm địa chỉ điểm nghỉ gần tuyến"
              accessibilityLabel="Tìm địa chỉ điểm nghỉ"
              style={styles.input}
            />
            {w.settingsError && (
              <Text cssInterop={false} style={styles.error}>
                {w.settingsError}
              </Text>
            )}
            {w.submissionError && (
              <Text cssInterop={false} style={styles.error}>
                {w.submissionError}
              </Text>
            )}
            <LocationSuggestionList
              rows={loc.rows}
              loading={loc.loading}
              isTyping={loc.isTyping}
              isPartialQuery={loc.isPartialQuery}
              errorMessage={loc.errorMessage}
              onSelect={loc.selectLocation}
              onOpenMap={loc.openMap}
            />
          </SafeAreaView>
        )}
      </Modal>
      {selected && stop && w.isRouteCurrent && w.settingsReady && (
        <StopDeparturePicker
          visible
          arrivalIso={stop.arrivalIso}
          maxStopWaitMinutes={w.maxStopWaitMinutes}
          valueIso={selected.departureIso}
          onConfirm={confirm}
          onClose={() => setSelectedId(null)}
        />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, gap: 12 },
  button: { padding: 16 },
  input: { padding: 16, borderWidth: 1, borderColor: colors.border, borderRadius: 12 },
  error: { color: colors.danger },
});
