import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Search, Star } from 'lucide-react-native';
import { useTripSearch, MAX_SEATS } from '@/hooks/use-trip-search';
import { useLocationSearch } from '@/hooks/use-location-search';
import { SearchLocationFields } from '@/components/search/search-location-fields';
import { LocationSuggestionList } from '@/components/search/location-suggestion-list';
import { SearchScheduleFields } from '@/components/search/search-schedule-fields';
import { SeatsStepper } from '@/components/search/seats-stepper';
import { SearchQuickPicks } from '@/components/search/search-quick-picks';
import { DatePickerModal } from '@/components/home/date-picker-modal';
import { TimePickerModal } from '@/components/home/time-picker-modal';
import { MapPickerModal } from '@/components/map/map-picker-modal';
import { useIsFocused } from 'expo-router';
import { useForegroundLocation } from '@/hooks/use-foreground-location.android';
import { colors } from '@/theme/colors';

/**
 * Trip search form — opened from Home. Origin/destination are edited inline
 * (the rest of the form is swapped for suggestions while typing). No map here
 * except the map picker, which mounts only when opened.
 */
export default function SearchScreen() {
  const s = useTripSearch();
  const loc = useLocationSearch();
  const focused = useIsFocused();
  useForegroundLocation({ enabled: focused && loc.isMapOpen, requestOnEntry: focused });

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
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      {/* ── Header ── */}
      <View className="flex-row items-center px-3 pt-1 pb-2">
        <TouchableOpacity
          onPress={loc.isEditing ? loc.stopEditing : s.goBack}
          className="w-11 h-11 items-center justify-center"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <ChevronLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text className="flex-1 text-lg font-bold text-ink ml-1">
          {loc.isEditing ? loc.editingTitle : 'Tìm chuyến'}
        </Text>
        {!loc.isEditing && (
          <TouchableOpacity
            onPress={s.saveAsFixedSchedule}
            className="w-11 h-11 rounded-full bg-white border border-gray-200 items-center justify-center mr-2"
            accessibilityRole="button"
            accessibilityLabel={
              s.isSavedSchedule ? 'Đã lưu vào Lịch cố định' : 'Lưu vào Lịch cố định'
            }
          >
            <Star
              size={18}
              color={s.isSavedSchedule ? colors.star : colors.textBody}
              fill={s.isSavedSchedule ? colors.star : 'transparent'}
            />
          </TouchableOpacity>
        )}
      </View>

      {loc.isEditing ? (
        <>
          <View className="mx-5 mt-2">{locationFields}</View>
          <LocationSuggestionList
            rows={loc.rows}
            loading={loc.loading}
            isTyping={loc.isTyping}
            isPartialQuery={loc.isPartialQuery}
            errorMessage={loc.errorMessage}
            onSelect={loc.selectLocation}
            onOpenMap={loc.openMap}
          />
        </>
      ) : (
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* ── Form ── */}
          <View className="mx-5 mt-2 bg-white rounded-3xl p-4 border border-gray-100 shadow-sm">
            {locationFields}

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

            <SeatsStepper
              seats={s.seatsNeeded}
              max={MAX_SEATS}
              onDecrement={s.handleDecrement}
              onIncrement={s.handleIncrement}
            />

            <TouchableOpacity
              onPress={() => s.handleSearch({ isEditingLocation: loc.isEditing })}
              activeOpacity={0.8}
              className={`mt-4 py-3.5 rounded-2xl flex-row items-center justify-center ${
                s.canSearch ? 'bg-brand-700 active:bg-brand-900' : 'bg-gray-300'
              }`}
              accessibilityRole="button"
              accessibilityLabel="Tìm chuyến"
            >
              <Search size={18} color={colors.white} />
              <Text className="text-white font-bold text-base ml-2">Tìm chuyến</Text>
            </TouchableOpacity>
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
