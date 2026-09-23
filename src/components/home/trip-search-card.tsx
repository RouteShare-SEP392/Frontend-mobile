import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import {
  Car,
  Bike,
  Repeat,
  Calendar,
  Clock,
  User,
  Minus,
  Plus,
  ChevronDown,
  CalendarRange,
  ArrowUpDown,
} from 'lucide-react-native';
import { useTripSearch } from '@/hooks/use-trip-search';
import { VehicleSelectModal } from './vehicle-select-modal';
import { DurationCalendarModal } from './duration-calendar-modal';
import { DatePickerModal } from './date-picker-modal';
import { TimePickerModal } from './time-picker-modal';
import { AddressAutocomplete } from '@/components/map/address-autocomplete';
import { MapPickerModal } from '@/components/map/map-picker-modal';
import { RouteMap } from '@/components/map/route-map';

export const TripSearchCard = React.memo(function TripSearchCard() {
  const {
    tripType,
    setTripType,
    origin,
    destination,
    handleSelectOrigin,
    handleSelectDestination,
    handleSwapLocations,
    mapPickerTarget,
    openOriginMapPicker,
    openDestinationMapPicker,
    closeMapPicker,
    handleMapPickerConfirm,
    selectedDays,
    toggleDay,
    selectWeekdayPreset,
    selectAllWeekPreset,
    fixedTime,
    openDatePicker,
    isDatePickerOpen,
    closeDatePicker,
    datePickerViewDate,
    datePickerPrevMonth,
    datePickerNextMonth,
    confirmDepartureDate,
    departureDateValue,
    openTimePicker,
    isTimePickerOpen,
    closeTimePicker,
    confirmFixedTime,
    vehicleType,
    isVehicleModalOpen,
    setVehicleModalOpen,
    closeVehicleModal,
    handleSelectVehicle,
    durationText,
    durationWeeks,
    isCalendarModalOpen,
    tempStartDate,
    tempEndDate,
    calendarViewDate,
    handleOpenCalendar,
    handleCloseCalendar,
    handlePrevMonth,
    handleNextMonth,
    handleSelectDay,
    handlePresetMonthRange,
    handleConfirmCalendar,
    departureDateFormatted,
    seatsNeeded,
    currentMaxSeats,
    handleDecrement,
    handleIncrement,
    handleSearch,
  } = useTripSearch();

  const isWeekdayPreset =
    selectedDays.length === 5 &&
    ['T2', 'T3', 'T4', 'T5', 'T6'].every((d) => selectedDays.includes(d));
  const isAllWeekPreset = selectedDays.length === 7;

  return (
    <View className="mx-5 mt-4 mb-8 bg-white rounded-3xl p-5 border border-gray-100 shadow-md">
      {/* ── 1. Trip Type Toggle ── */}
      <View className="bg-gray-100/90 rounded-full p-1 flex-row items-center">
        <TouchableOpacity
          onPress={() => setTripType('single')}
          className={`flex-1 flex-row items-center justify-center py-2.5 px-3 rounded-full ${
            tripType === 'single' ? 'bg-emerald-600' : ''
          }`}
        >
          <Car size={15} color={tripType === 'single' ? '#ffffff' : '#4b5563'} />
          <Text
            className={`ml-2 text-xs font-bold ${
              tripType === 'single' ? 'text-white' : 'text-gray-600'
            }`}
          >
            Chuyến lẻ (1 lần)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setTripType('recurring')}
          className={`flex-1 flex-row items-center justify-center py-2.5 px-3 rounded-full ${
            tripType === 'recurring' ? 'bg-emerald-600' : ''
          }`}
        >
          <Repeat size={14} color={tripType === 'recurring' ? '#ffffff' : '#4b5563'} />
          <Text
            className={`ml-2 text-xs font-bold ${
              tripType === 'recurring' ? 'text-white' : 'text-gray-600'
            }`}
          >
            Đi định kỳ (T2–T6)
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── 2. Card Title ── */}
      <Text className="mt-4 mb-3 text-xl font-bold text-gray-900">
        {tripType === 'recurring' ? 'Tìm lịch trình đi chung định kỳ' : 'Bạn muốn đi đâu hôm nay?'}
      </Text>

      {/* ── 3. Origin & Destination ── */}
      <View className="bg-white rounded-2xl p-3.5 border border-gray-200/80 mb-3">
        <View className="flex-row items-start">
          <View className="items-center mr-3 pt-1">
            <View className="w-3 h-3 rounded-full bg-emerald-600" />
            <View className="w-0.5 h-8 bg-gray-200 my-1" />
            <View className="w-3 h-3 rounded-sm bg-orange-500" />
          </View>

          <View className="flex-1">
            <View className="pb-2 border-b border-gray-100">
              <AddressAutocomplete
                label="Điểm đón"
                value={origin}
                placeholder="FPT University HCMC"
                pinColor="#059669"
                onSelect={handleSelectOrigin}
                onOpenMapPicker={openOriginMapPicker}
              />
            </View>

            <View className="pt-2">
              <AddressAutocomplete
                label="Điểm đến"
                value={destination}
                placeholder="Chợ Bến Thành, Q.1"
                pinColor="#f97316"
                onSelect={handleSelectDestination}
                onOpenMapPicker={openDestinationMapPicker}
              />
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSwapLocations}
            className="w-9 h-9 rounded-full bg-gray-50 border border-gray-200 items-center justify-center self-center ml-2 active:bg-gray-100"
          >
            <ArrowUpDown size={15} color="#4b5563" />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── 3b. Live route preview (OSM + OSRM) ── */}
      <View className="rounded-2xl overflow-hidden border border-gray-200 mb-3">
        <RouteMap
          height={260}
          origin={origin}
          destination={destination}
          showDetailTags
          interactive
        />
      </View>

      {/* ── 4. Dynamic Middle Section ── */}
      {tripType === 'single' ? (
        <>
          {/* Row 1: Ngày đi & Giờ đón */}
          <View className="flex-row gap-2.5 mb-3">
            <View className="flex-1">
              <TouchableOpacity
                onPress={openDatePicker}
                activeOpacity={0.7}
                className="bg-white rounded-2xl p-3 border border-gray-200/80 h-[68px] justify-between"
              >
                <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  Ngày đi
                </Text>
                <View className="flex-row items-center h-7">
                  <Calendar size={15} color="#059669" />
                  <Text className="text-sm font-bold text-gray-900 ml-2" numberOfLines={1}>
                    {departureDateFormatted}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            <View className="flex-1">
              <TouchableOpacity
                onPress={openTimePicker}
                activeOpacity={0.7}
                className="bg-white rounded-2xl p-3 border border-gray-200/80 h-[68px] justify-between"
              >
                <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  Giờ đón
                </Text>
                <View className="flex-row items-center h-7">
                  <Clock size={15} color="#059669" />
                  <Text className="text-sm font-bold text-gray-900 ml-2">{fixedTime}</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Row 2: Phương tiện & Số người đi cùng */}
          <View className="flex-row gap-2.5 mb-1">
            {/* Phương tiện (Xe máy / Ôtô 4 chỗ / Ôtô 7 chỗ) */}
            <View className="flex-1">
              <TouchableOpacity
                onPress={() => setVehicleModalOpen(true)}
                activeOpacity={0.7}
                className="bg-white rounded-2xl p-3 border border-gray-200/80 h-[68px] justify-between"
              >
                <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  Phương tiện
                </Text>
                <View className="flex-row items-center justify-between h-7">
                  <View className="flex-row items-center flex-1 mr-1">
                    {vehicleType === 'Xe máy' ? (
                      <Bike size={15} color="#059669" />
                    ) : (
                      <Car size={15} color="#059669" />
                    )}
                    <Text className="text-sm font-bold text-gray-900 ml-1.5" numberOfLines={1}>
                      {vehicleType}
                    </Text>
                  </View>
                  <ChevronDown size={14} color="#6b7280" />
                </View>
              </TouchableOpacity>
            </View>

            {/* Số người đi cùng */}
            <View className="flex-1">
              <View className="bg-white rounded-2xl p-3 border border-gray-200/80 h-[68px] justify-between">
                <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  Số người
                </Text>
                <View className="flex-row items-center justify-between h-7">
                  <View className="flex-row items-center">
                    <User size={14} color="#059669" />
                    <Text className="text-xs font-bold text-gray-900 ml-1">
                      {seatsNeeded}/{currentMaxSeats}
                    </Text>
                  </View>
                  <View className="flex-row items-center bg-gray-100 rounded-lg p-0.5">
                    <TouchableOpacity
                      onPress={handleDecrement}
                      disabled={seatsNeeded <= 1}
                      className="w-6 h-6 rounded bg-white items-center justify-center border border-gray-200"
                    >
                      <Minus size={12} color={seatsNeeded <= 1 ? '#d1d5db' : '#374151'} />
                    </TouchableOpacity>
                    <Text className="text-xs font-bold text-gray-900 px-1.5">{seatsNeeded}</Text>
                    <TouchableOpacity
                      onPress={handleIncrement}
                      disabled={seatsNeeded >= currentMaxSeats}
                      className="w-6 h-6 rounded bg-white items-center justify-center border border-gray-200"
                    >
                      <Plus
                        size={12}
                        color={seatsNeeded >= currentMaxSeats ? '#d1d5db' : '#374151'}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </>
      ) : (
        <>
          {/* Recurring Days */}
          <View className="bg-white rounded-2xl p-3.5 border border-gray-200/80 mb-3">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                Các ngày lặp lại hàng tuần
              </Text>
              <View className="flex-row items-center">
                <TouchableOpacity
                  onPress={selectWeekdayPreset}
                  className={`px-2 py-0.5 rounded-full ${
                    isWeekdayPreset ? 'bg-emerald-100' : 'bg-gray-100'
                  }`}
                >
                  <Text
                    className={`text-[11px] font-bold ${
                      isWeekdayPreset ? 'text-emerald-800' : 'text-gray-600'
                    }`}
                  >
                    T2–T6
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={selectAllWeekPreset}
                  className={`px-2 py-0.5 rounded-full ml-1.5 ${
                    isAllWeekPreset ? 'bg-emerald-100' : 'bg-gray-100'
                  }`}
                >
                  <Text
                    className={`text-[11px] font-bold ${
                      isAllWeekPreset ? 'text-emerald-800' : 'text-gray-600'
                    }`}
                  >
                    Cả tuần
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View className="flex-row justify-between items-center pt-1">
              {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((day) => {
                const isSelected = selectedDays.includes(day);
                return (
                  <TouchableOpacity
                    key={day}
                    onPress={() => toggleDay(day)}
                    className={`w-9 h-9 rounded-full items-center justify-center ${
                      isSelected ? 'bg-emerald-600' : 'bg-white border border-gray-200'
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-gray-700'}`}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Duration Field (Calendar Picker) */}
          <TouchableOpacity
            onPress={handleOpenCalendar}
            activeOpacity={0.7}
            className="bg-white rounded-2xl p-3.5 border border-gray-200/80 mb-3"
          >
            <View className="flex-row items-center justify-between">
              <Text
                className="flex-1 text-[10px] uppercase font-bold text-gray-400 tracking-wider mr-2"
                numberOfLines={1}
              >
                Thời gian định kỳ (Duration)
              </Text>
              <Text className="text-xs font-semibold text-emerald-700 shrink-0" numberOfLines={1}>
                {durationWeeks}
              </Text>
            </View>
            <View className="flex-row items-center justify-between mt-1.5">
              <View className="flex-row items-center">
                <CalendarRange size={16} color="#059669" />
                <Text className="text-sm font-bold text-gray-900 ml-2">{durationText}</Text>
              </View>
              <View className="bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                <Text className="text-[10px] font-bold text-emerald-800">Chọn lịch</Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Fixed Time & Vehicle */}
          <View className="flex-row gap-2.5">
            <View className="flex-1">
              <TouchableOpacity
                onPress={openTimePicker}
                activeOpacity={0.7}
                className="bg-white rounded-2xl p-3 border border-gray-200/80 h-[68px] justify-between"
              >
                <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  Giờ đón cố định
                </Text>
                <View className="flex-row items-center h-7">
                  <Clock size={15} color="#059669" />
                  <Text className="text-sm font-bold text-gray-900 ml-2">{fixedTime}</Text>
                </View>
              </TouchableOpacity>
            </View>

            <View className="flex-1">
              <TouchableOpacity
                onPress={() => setVehicleModalOpen(true)}
                activeOpacity={0.7}
                className="bg-white rounded-2xl p-3 border border-gray-200/80 h-[68px] justify-between"
              >
                <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  Phương tiện
                </Text>
                <View className="flex-row items-center justify-between h-7">
                  <View className="flex-row items-center flex-1 mr-1">
                    {vehicleType === 'Xe máy' ? (
                      <Bike size={15} color="#059669" />
                    ) : (
                      <Car size={15} color="#059669" />
                    )}
                    <Text className="text-sm font-bold text-gray-900 ml-1.5" numberOfLines={1}>
                      {vehicleType}
                    </Text>
                  </View>
                  <ChevronDown size={14} color="#6b7280" />
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}

      {/* ── 5. Search Action Button ── */}
      <TouchableOpacity
        onPress={handleSearch}
        activeOpacity={0.8}
        className="mt-4 bg-emerald-600 py-3.5 rounded-2xl items-center justify-center active:bg-emerald-700 shadow-md shadow-emerald-600/20"
      >
        <Text className="text-white font-bold text-base">Tìm chuyến đi phù hợp</Text>
      </TouchableOpacity>

      {/* ── Modals ── */}
      <VehicleSelectModal
        visible={isVehicleModalOpen}
        selectedVehicle={vehicleType}
        onSelect={handleSelectVehicle}
        onClose={closeVehicleModal}
      />

      <DurationCalendarModal
        visible={isCalendarModalOpen}
        startDate={tempStartDate}
        endDate={tempEndDate}
        calendarViewDate={calendarViewDate}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onSelectDay={handleSelectDay}
        onPresetRange={handlePresetMonthRange}
        onConfirm={handleConfirmCalendar}
        onClose={handleCloseCalendar}
      />

      <DatePickerModal
        visible={isDatePickerOpen}
        selectedDate={departureDateValue}
        calendarViewDate={datePickerViewDate}
        onPrevMonth={datePickerPrevMonth}
        onNextMonth={datePickerNextMonth}
        onSelectDay={confirmDepartureDate}
        onClose={closeDatePicker}
      />

      <TimePickerModal
        visible={isTimePickerOpen}
        value={fixedTime}
        onConfirm={confirmFixedTime}
        onClose={closeTimePicker}
      />

      <MapPickerModal
        visible={mapPickerTarget === 'origin'}
        title="Chọn điểm đón"
        initialLocation={origin}
        onClose={closeMapPicker}
        onConfirm={handleMapPickerConfirm}
      />
      <MapPickerModal
        visible={mapPickerTarget === 'destination'}
        title="Chọn điểm đến"
        initialLocation={destination}
        onClose={closeMapPicker}
        onConfirm={handleMapPickerConfirm}
      />
    </View>
  );
});
