import React, { useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePublishLocationPicker } from '@/hooks/use-publish-location-picker';
import { PublishWaypointList } from './publish-waypoint-list';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { SearchLocationFields } from '@/components/search/search-location-fields';
import { LocationSuggestionList } from '@/components/search/location-suggestion-list';
import { MapPickerModal } from '@/components/map/map-picker-modal';
import { colors } from '@/theme/colors';

interface Props {
  wizard: ReturnType<typeof usePublishTrip>;
}
export function PublishLocationStep({ wizard: w }: Props) {
  const loc = usePublishLocationPicker(w);
  const swap = useCallback(() => {
    w.setOrigin(w.destination);
    w.setDestination(w.origin);
  }, [w]);
  return (
    <SafeAreaView style={styles.root}>
      <View cssInterop={false} style={styles.header}>
        <Pressable
          cssInterop={false}
          onPress={loc.isEditing ? loc.stopEditing : () => w.setCurrentStep(1)}
          accessibilityLabel="Quay lại"
        >
          <Text cssInterop={false} style={styles.title}>
            ‹ {loc.isEditing ? loc.editingTitle : 'Đăng chuyến đi'}
          </Text>
        </Pressable>
        <Text cssInterop={false} style={styles.hint}>
          Bước 2/4: Lộ trình di chuyển
        </Text>
      </View>
      <View cssInterop={false} style={styles.fields}>
        <SearchLocationFields
          origin={w.origin}
          destination={w.destination}
          editingTarget={loc.endpointTarget}
          query={loc.query}
          onChangeQuery={loc.setQuery}
          onPressOrigin={loc.editOrigin}
          onPressDestination={loc.editDestination}
          onSwap={swap}
        />
      </View>
      {loc.isWaypointEditing && (
        <TextInput
          cssInterop={false}
          autoFocus
          accessibilityLabel="Tìm địa chỉ điểm dừng nghỉ"
          value={loc.query}
          onChangeText={loc.setQuery}
          placeholder="Nhập địa chỉ điểm dừng nghỉ"
          style={styles.waypointInput}
        />
      )}
      {loc.isEditing ? (
        <LocationSuggestionList
          rows={loc.rows}
          loading={loc.loading}
          isTyping={loc.isTyping}
          isPartialQuery={loc.isPartialQuery}
          errorMessage={loc.errorMessage}
          onSelect={loc.selectLocation}
          onOpenMap={loc.openMap}
        />
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <PublishWaypointList
            waypoints={w.waypoints}
            onAdd={loc.addWaypointLocation}
            onEdit={loc.editWaypoint}
            onRemove={w.removeWaypoint}
            onMove={w.moveWaypoint}
          />
          <View cssInterop={false} style={styles.actions}>
            {w.settingsError && (
              <View cssInterop={false}>
                <Text cssInterop={false} style={styles.error}>
                  {w.settingsError}
                </Text>
                <Pressable
                  cssInterop={false}
                  onPress={() => {
                    void w.refreshSettings().catch(() => {});
                  }}
                >
                  <Text cssInterop={false}>Thử lại cấu hình</Text>
                </Pressable>
              </View>
            )}
            {w.submissionError && (
              <Text cssInterop={false} style={styles.error}>
                {w.submissionError}
              </Text>
            )}
            <Pressable
              cssInterop={false}
              disabled={!w.origin || !w.destination || w.previewLoading || !w.settingsReady}
              onPress={w.computeAndGoToStep3}
              style={[
                styles.button,
                (!w.origin || !w.destination || w.previewLoading) && styles.disabled,
              ]}
            >
              {w.previewLoading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text cssInterop={false} style={styles.buttonText}>
                  Xem lộ trình & giá →
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      )}
      {loc.isMapOpen && (
        <MapPickerModal
          visible
          title={loc.editingTitle}
          initialLocation={loc.initialLocation ?? undefined}
          onClose={loc.closeMap}
          onConfirm={loc.confirmMapLocation}
        />
      )}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  content: { paddingBottom: 24 },
  waypointInput: {
    margin: 20,
    minHeight: 44,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.white,
    color: colors.text,
  },
  root: { flex: 1, backgroundColor: colors.canvas },
  header: { padding: 20, gap: 8 },
  title: { fontSize: 20, fontWeight: '700', color: colors.text },
  hint: { color: colors.textSecondary, fontSize: 12 },
  fields: { marginHorizontal: 20 },
  actions: { margin: 20, gap: 16 },
  button: { padding: 16, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center' },
  disabled: { backgroundColor: colors.borderStrong },
  buttonText: { color: colors.white, fontWeight: '700' },
  error: { color: colors.danger },
});
