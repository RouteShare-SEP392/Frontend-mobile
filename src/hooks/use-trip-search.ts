import { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'expo-router';
import { useTripSearchStore } from '@/stores/use-search-store';
import { MapLocation } from '@/constants/map-locations';

export type TripType = 'single' | 'recurring';
export type VehicleType = 'Xe máy' | 'Ôtô 4 chỗ' | 'Ôtô 7 chỗ';

export const VEHICLE_OPTIONS: {
  id: VehicleType;
  name: VehicleType;
  desc: string;
  maxSeats: number;
}[] = [
  { id: 'Xe máy', name: 'Xe máy', desc: 'Tiết kiệm, linh hoạt (1 chỗ)', maxSeats: 1 },
  { id: 'Ôtô 4 chỗ', name: 'Ôtô 4 chỗ', desc: 'Thoải mái, tiện nghi (tối đa 3 chỗ)', maxSeats: 3 },
  { id: 'Ôtô 7 chỗ', name: 'Ôtô 7 chỗ', desc: 'Rộng rãi, nhiều chỗ (tối đa 6 chỗ)', maxSeats: 6 },
];

function formatVietnameseDate(dateStr: string): string {
  const date = new Date(dateStr);
  const dayNames = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  const dayName = dayNames[date.getDay()];
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dayName}, ${dd}/${mm}`;
}

export function formatDateDMY(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function useTripSearch() {
  const router = useRouter();
  const {
    origin,
    destination,
    departureDate,
    seatsNeeded,
    setOrigin,
    setDestination,
    swapLocations,
    setSeatsNeeded,
  } = useTripSearchStore();

  const handleSearch = useCallback(() => {
    router.push('/(tabs)/trip-search-results');
  }, [router]);

  const [tripType, setTripType] = useState<TripType>('single');
  const [selectedDays, setSelectedDays] = useState<string[]>(['T2', 'T3', 'T4', 'T5', 'T6']);
  const [fixedTime, setFixedTime] = useState('07:00 AM');
  const [vehicleType, setVehicleType] = useState<VehicleType>('Ôtô 4 chỗ');
  const [isVehicleModalOpen, setVehicleModalOpen] = useState(false);
  const [mapPickerTarget, setMapPickerTarget] = useState<'origin' | 'destination' | null>(null);

  const [durationStartDate, setDurationStartDate] = useState<Date>(new Date(2026, 8, 18));
  const [durationEndDate, setDurationEndDate] = useState<Date>(new Date(2026, 9, 18));
  const [isCalendarModalOpen, setCalendarModalOpen] = useState(false);

  const [tempStartDate, setTempStartDate] = useState<Date>(new Date(2026, 8, 18));
  const [tempEndDate, setTempEndDate] = useState<Date | null>(new Date(2026, 9, 18));
  const [calendarViewDate, setCalendarViewDate] = useState<Date>(new Date(2026, 8, 1));

  const departureDateFormatted = useMemo(
    () => formatVietnameseDate(departureDate),
    [departureDate],
  );

  const durationText = useMemo(() => {
    return `${formatDateDMY(durationStartDate)} – ${formatDateDMY(durationEndDate)}`;
  }, [durationStartDate, durationEndDate]);

  const durationWeeks = useMemo(() => {
    const diffMs = durationEndDate.getTime() - durationStartDate.getTime();
    const diffDays = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));
    const months = Math.round(diffDays / 30);
    if (months >= 1) return `Khoảng ${months} tháng (${diffDays} ngày)`;
    return `${diffDays} ngày`;
  }, [durationStartDate, durationEndDate]);

  const handleSwapLocations = useCallback(() => {
    swapLocations();
  }, [swapLocations]);

  const handleSelectOrigin = useCallback(
    (location: MapLocation) => setOrigin(location),
    [setOrigin],
  );

  const handleSelectDestination = useCallback(
    (location: MapLocation) => setDestination(location),
    [setDestination],
  );

  const openOriginMapPicker = useCallback(() => setMapPickerTarget('origin'), []);
  const openDestinationMapPicker = useCallback(() => setMapPickerTarget('destination'), []);
  const closeMapPicker = useCallback(() => setMapPickerTarget(null), []);

  const handleMapPickerConfirm = useCallback(
    (location: MapLocation) => {
      if (mapPickerTarget === 'origin') setOrigin(location);
      if (mapPickerTarget === 'destination') setDestination(location);
      setMapPickerTarget(null);
    },
    [mapPickerTarget, setOrigin, setDestination],
  );

  const toggleDay = useCallback((day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  }, []);

  const selectWeekdayPreset = useCallback(() => {
    setSelectedDays(['T2', 'T3', 'T4', 'T5', 'T6']);
  }, []);

  const selectAllWeekPreset = useCallback(() => {
    setSelectedDays(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']);
  }, []);

  const currentMaxSeats = useMemo(() => {
    const found = VEHICLE_OPTIONS.find((v) => v.id === vehicleType);
    return found ? found.maxSeats : 4;
  }, [vehicleType]);

  const handleSelectVehicle = useCallback(
    (type: VehicleType) => {
      setVehicleType(type);
      setVehicleModalOpen(false);
      const opt = VEHICLE_OPTIONS.find((v) => v.id === type);
      if (opt && seatsNeeded > opt.maxSeats) {
        setSeatsNeeded(opt.maxSeats);
      }
    },
    [seatsNeeded, setSeatsNeeded],
  );

  const handleDecrement = useCallback(() => {
    if (seatsNeeded > 1) setSeatsNeeded(seatsNeeded - 1);
  }, [seatsNeeded, setSeatsNeeded]);

  const handleIncrement = useCallback(() => {
    if (seatsNeeded < currentMaxSeats) setSeatsNeeded(seatsNeeded + 1);
  }, [seatsNeeded, currentMaxSeats, setSeatsNeeded]);

  const handleOpenCalendar = useCallback(() => {
    setTempStartDate(durationStartDate);
    setTempEndDate(durationEndDate);
    setCalendarViewDate(new Date(durationStartDate.getFullYear(), durationStartDate.getMonth(), 1));
    setCalendarModalOpen(true);
  }, [durationStartDate, durationEndDate]);

  const handleCloseCalendar = useCallback(() => {
    setCalendarModalOpen(false);
  }, []);

  const handlePrevMonth = useCallback(() => {
    setCalendarViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  }, []);

  const handleNextMonth = useCallback(() => {
    setCalendarViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  }, []);

  const handleSelectDay = useCallback(
    (selected: Date) => {
      if (!tempStartDate || (tempStartDate && tempEndDate)) {
        setTempStartDate(selected);
        setTempEndDate(null);
      } else {
        if (selected.getTime() < tempStartDate.getTime()) {
          setTempStartDate(selected);
          setTempEndDate(null);
        } else {
          setTempEndDate(selected);
        }
      }
    },
    [tempStartDate, tempEndDate],
  );

  const handlePresetMonthRange = useCallback((months: number) => {
    const start = new Date(2026, 8, 18);
    const end = new Date(2026, 8 + months, 18);
    setTempStartDate(start);
    setTempEndDate(end);
    setCalendarViewDate(new Date(2026, 8, 1));
  }, []);

  const handleConfirmCalendar = useCallback(() => {
    if (tempStartDate && tempEndDate) {
      setDurationStartDate(tempStartDate);
      setDurationEndDate(tempEndDate);
    } else if (tempStartDate && !tempEndDate) {
      setDurationStartDate(tempStartDate);
      const autoEnd = new Date(
        tempStartDate.getFullYear(),
        tempStartDate.getMonth() + 1,
        tempStartDate.getDate(),
      );
      setDurationEndDate(autoEnd);
    }
    setCalendarModalOpen(false);
  }, [tempStartDate, tempEndDate]);

  return {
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
    setFixedTime,
    vehicleType,
    isVehicleModalOpen,
    setVehicleModalOpen,
    handleSelectVehicle,
    durationStartDate,
    durationEndDate,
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
  };
}
