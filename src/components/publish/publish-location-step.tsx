import React, { useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouteLocationPicker } from '@/hooks/use-route-location-picker';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { SearchLocationFields } from '@/components/search/search-location-fields';
import { LocationSuggestionList } from '@/components/search/location-suggestion-list';
import { MapPickerModal } from '@/components/map/map-picker-modal';
import { colors } from '@/theme/colors';

interface Props {
  wizard: ReturnType<typeof usePublishTrip>;
}
export function PublishLocationStep({ wizard: w }: Props) {
  const loc = useRouteLocationPicker({
    onChangeOrigin: w.setOrigin,
    onChangeDestination: w.setDestination,
  });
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
          editingTarget={loc.editingTarget}
          query={loc.query}
          onChangeQuery={loc.setQuery}
          onPressOrigin={loc.editOrigin}
          onPressDestination={loc.editDestination}
          onSwap={swap}
        />
      </View>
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
        <View cssInterop={false} style={styles.actions}>
          {w.submissionError && (
            <Text cssInterop={false} style={styles.error}>
              {w.submissionError}
            </Text>
          )}
          <Pressable
            cssInterop={false}
            disabled={!w.origin || !w.destination || w.previewLoading}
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
      )}
      {loc.isMapOpen && (
        <MapPickerModal
          visible
          title={loc.editingTitle}
          initialLocation={(loc.editingTarget === 'origin' ? w.origin : w.destination) ?? undefined}
          onClose={loc.closeMap}
          onConfirm={loc.confirmMapLocation}
        />
      )}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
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
