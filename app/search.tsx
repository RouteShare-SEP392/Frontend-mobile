import React, { useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { useGoongMapPicker } from '@/hooks/use-goong-map-picker';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Star } from 'lucide-react-native';
import { Search } from '@/components/ui/solid-icons';
import { useTripSearch } from '@/hooks/use-trip-search';
import { useLocationSearch } from '@/hooks/use-location-search';
import { SearchLocationFields } from '@/components/search/search-location-fields';
import { PlaceSearchPanel } from '@/components/search/place-search-panel';
import { SearchScheduleFields } from '@/components/search/search-schedule-fields';
import { SeatsStepper } from '@/components/search/seats-stepper';
import { VehicleTypePicker } from '@/components/search/vehicle-type-picker';
import { SearchQuickPicks } from '@/components/search/search-quick-picks';
import { DatePickerModal } from '@/components/home/date-picker-modal';
import { TimePickerModal } from '@/components/home/time-picker-modal';
import { MapPickerModal } from '@/components/map/map-picker-modal';
import { useIsFocused, useLocalSearchParams } from 'expo-router';
import { useForegroundLocation } from '@/hooks/use-foreground-location.android';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';

export default function SearchScreen() {
  const s = useTripSearch();
  const loc = useLocationSearch();
  const currentLocation = useGoongMapPicker();
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState(false);
  const isPickingOrigin = useRef(false);
  useEffect(() => {
    isPickingOrigin.current = loc.editingTarget === 'origin';
    return () => {
      isPickingOrigin.current = false;
    };
  }, [loc.editingTarget]);
  const focused = useIsFocused();
  useForegroundLocation({ enabled: focused && loc.isMapOpen });

  // Home's "Bạn muốn đi đâu?" opens straight into the destination input (Grab-style).
  const { focus } = useLocalSearchParams<{ focus?: string }>();
  const openedFromEntry = focus === 'destination';
  const autoFocused = useRef(false);
  const { editDestination } = loc;
  useEffect(() => {
    if (!openedFromEntry || autoFocused.current) return;
    autoFocused.current = true;
    editDestination();
  }, [openedFromEntry, editDestination]);

  // Backing out of that first destination pick returns to Home, like Grab.
  const [entryEditing, setEntryEditing] = useState(openedFromEntry);
  const sawEntryEdit = useRef(false);
  useEffect(() => {
    if (loc.isEditing) sawEntryEdit.current = true;
    else if (sawEntryEdit.current) setEntryEditing(false);
  }, [loc.isEditing]);
  const leaveEditing = entryEditing ? s.goBack : loc.stopEditing;

  const locationFields = (
    <SearchLocationFields
      origin={s.origin}
      destination={s.destination}
      editingTarget={loc.editingTarget}
      query={loc.query}
      onChangeQuery={loc.setQuery}
      onPressOrigin={loc.editOrigin}
      onPressDestination={loc.editDestination}
      onSwap={s.swapLocations}
    />
  );

  return (
    <SafeAreaView className="flex-1 bg-surface" edges={['top']}>
      {/* ── Header ── */}
      <View className="flex-row items-center px-3 pt-1 pb-2 bg-surface border-b border-neutral-100">
        <Pressable
          onPress={loc.isEditing ? leaveEditing : s.goBack}
          className="w-11 h-11 items-center justify-center active:opacity-70"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <Icon icon={ChevronLeft} size="lg" tone="ink" />
        </Pressable>
        <Text className="flex-1 text-lg font-bold text-ink ml-1">Tìm chuyến</Text>
        <Pressable
          onPress={s.saveAsFixedSchedule}
          className="w-11 h-11 rounded-full bg-surface border border-neutral-200 items-center justify-center mr-2 active:bg-surface-muted"
          accessibilityRole="button"
          accessibilityLabel={
            s.isSavedSchedule ? 'Đã lưu vào Lịch cố định' : 'Lưu vào Lịch cố định'
          }
        >
          <Icon
            icon={Star}
            size="md"
            tone={s.isSavedSchedule ? 'star' : 'muted'}
            filled={s.isSavedSchedule}
          />
        </Pressable>
      </View>

      <View className="px-5 pt-4">{locationFields}</View>

      {loc.isEditing && loc.editingTarget ? (
        <View className="flex-1 mt-2">
          {loc.editingTarget === 'origin' && (
            <View className="px-5">
              <Pressable
                accessibilityRole="button"
                disabled={locating}
                className="min-h-11 justify-center"
                onPress={async () => {
                  setLocating(true);
                  setLocationError(false);
                  try {
                    const permission = await Location.requestForegroundPermissionsAsync();
                    if (permission.status !== 'granted') throw new Error();
                    const { coords } = await Location.getCurrentPositionAsync({
                      accuracy: Location.Accuracy.Balanced,
                    });
                    const point = await currentLocation.resolveForConfirmation({
                      latitude: coords.latitude,
                      longitude: coords.longitude,
                    });
                    if (point && isPickingOrigin.current) await loc.selectLocation(point);
                  } catch {
                    setLocationError(true);
                  } finally {
                    setLocating(false);
                  }
                }}
              >
                <Text className="font-semibold text-primary">
                  {locating ? 'Đang lấy vị trí…' : 'Vị trí hiện tại của bạn'}
                </Text>
              </Pressable>
              {(locationError || currentLocation.locationError) && (
                <Text className="text-danger">
                  Không lấy được vị trí. Hãy kiểm tra quyền định vị hoặc nhập địa chỉ.
                </Text>
              )}
            </View>
          )}
          <PlaceSearchPanel
            rows={loc.rows}
            query={loc.query}
            loading={loc.loading}
            isTyping={loc.isTyping}
            isPartialQuery={loc.isPartialQuery}
            errorMessage={loc.errorMessage}
            onSelect={loc.selectLocation}
            onOpenMap={loc.openMap}
          />
        </View>
      ) : (
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* ── Form ── */}
          <View className="px-5">
            <SearchScheduleFields
              dateLabel={s.departureDateLabel}
              time={s.fixedTime}
              isRecurring={s.isRecurring}
              onToggleRecurring={s.toggleRecurring}
              onPressDate={s.openDepartureDatePicker}
              onPressTime={s.openTimePicker}
              selectedDays={s.selectedDays}
              onToggleDay={s.toggleDay}
              endDateLabel={s.recurringEndDateLabel}
              weeks={s.recurringWeeks}
              onPressEndDate={s.openEndDatePicker}
            />

            <VehicleTypePicker value={s.vehicleFilter} onChange={s.setVehicleFilter} />

            <SeatsStepper
              seats={s.seatsNeeded}
              max={s.maxSeats}
              onDecrement={s.handleDecrement}
              onIncrement={s.handleIncrement}
            />

            <Button
              leftIcon={Search}
              size="lg"
              fullWidth
              disabled={!s.canSearch}
              onPress={() => s.handleSearch({ isEditingLocation: loc.isEditing })}
              className="mt-4"
            >
              Tìm chuyến
            </Button>
          </View>

          <SearchQuickPicks
            recentSearches={s.recentSearches}
            fixedSchedules={s.fixedSchedules}
            onSelectRecent={s.selectRecentSearch}
            onSelectSchedule={s.selectFixedSchedule}
          />
        </ScrollView>
      )}

      {/* Pickers mount only while open. */}
      {s.isDatePickerOpen && (
        <DatePickerModal
          limitToTripHorizon={s.limitDatePickerToTripHorizon}
          visible
          selectedDate={s.datePickerSelectedDate}
          calendarViewDate={s.datePickerViewDate}
          onPrevMonth={s.datePickerPrevMonth}
          onNextMonth={s.datePickerNextMonth}
          onSelectDay={s.confirmDate}
          onClose={s.closeDatePicker}
        />
      )}
      {s.isTimePickerOpen && (
        <TimePickerModal
          visible
          value={s.fixedTime}
          onConfirm={s.confirmTime}
          onClose={s.closeTimePicker}
        />
      )}
      {loc.isMapOpen && (
        <MapPickerModal
          visible
          title={loc.editingTitle}
          initialLocation={(loc.editingTarget === 'origin' ? s.origin : s.destination) ?? undefined}
          onClose={loc.closeMap}
          onConfirm={loc.confirmMapLocation}
        />
      )}
    </SafeAreaView>
  );
}
