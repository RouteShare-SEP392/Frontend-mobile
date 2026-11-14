import { RecurringCalendarPreview } from './recurring-calendar-preview';
import { RecurringWeekdays } from './recurring-weekdays';
import { recurringCalendar } from '@/lib/recurring-calendar';
import { PublishDepartureFields } from './publish-departure-fields';
import { PublishStepHeader } from './publish-step-header';
import React, { useCallback, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePublishLocationPicker } from '@/hooks/use-publish-location-picker';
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
  const [calendarNow] = useState(Date.now);
  const calendar = recurringCalendar(
    w.recurringWeekdays,
    w.departureTimeStr,
    calendarNow,
    w.settings?.minDepartureLeadMinutes ?? 0,
  );
  const swap = useCallback(() => {
    w.setOrigin(w.destination);
    w.setDestination(w.origin);
  }, [w]);
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.root}>
      <PublishStepHeader
        step={2}
        title={w.recurring ? 'Điểm đi & lịch chạy' : undefined}
        onBack={loc.isEditing ? loc.stopEditing : () => w.setCurrentStep(1)}
      />
      <View cssInterop={false} style={styles.fields}>
        <SearchLocationFields
          purpose="driver"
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
          <View cssInterop={false} style={w.recurring ? styles.recurringCard : undefined}>
            <PublishDepartureFields
              recurring={w.recurring}
              date={w.departureDate}
              time={w.departureTimeStr}
              onDate={w.setDepartureDate}
              onTime={w.setDepartureTimeStr}
              disabled={w.previewLoading}
            />
            {w.scheduleConflict && (
              <Text accessibilityRole="alert" cssInterop={false} style={styles.error}>
                {w.scheduleConflict}
              </Text>
            )}
            {w.recurring && (
              <>
                <View cssInterop={false} style={styles.weekdayHeader}>
                  <Text cssInterop={false} style={styles.sectionTitle}>
                    Định kỳ vào
                  </Text>
                  <Text cssInterop={false} style={styles.hint}>
                    {calendar.today.label}
                  </Text>
                </View>
                <RecurringWeekdays
                  today={calendar.today.weekday}
                  value={w.recurringWeekdays}
                  onChange={w.setRecurringWeekdays}
                  disabled={w.previewLoading}
                />
                <RecurringCalendarPreview
                  minLeadMinutes={w.settings?.minDepartureLeadMinutes ?? 0}
                  weekdays={w.recurringWeekdays}
                  time={w.departureTimeStr}
                />
              </>
            )}
          </View>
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
              disabled={
                !w.origin ||
                !w.destination ||
                w.previewLoading ||
                !w.settingsReady ||
                (w.recurring && !w.recurringWeekdays.length)
              }
              onPress={w.computeAndGoToStep3}
              style={[
                styles.button,
                (!w.origin ||
                  !w.destination ||
                  w.previewLoading ||
                  !w.settingsReady ||
                  (w.recurring && !w.recurringWeekdays.length)) &&
                  styles.disabled,
              ]}
            >
              {w.previewLoading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text cssInterop={false} style={styles.buttonText}>
                  Tiếp tục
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
  content: { padding: 20, paddingBottom: 24, gap: 16 },
  root: { flex: 1, backgroundColor: colors.canvas },
  hint: { color: colors.textSecondary, fontSize: 12 },
  fields: { marginHorizontal: 20 },
  actions: { gap: 16 },
  recurringCard: { backgroundColor: colors.white, padding: 12, borderRadius: 16, gap: 14 },
  weekdayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: colors.text },
  button: { padding: 16, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center' },
  disabled: { backgroundColor: colors.borderStrong },
  buttonText: { color: colors.white, fontWeight: '700' },
  error: { color: colors.danger },
});
