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

function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, date.getDate());
}

export function useTripSearch() {
  const router = useRouter();
  const {
    origin,
    destination,
    departureDate,
    fixedTime,
    seatsNeeded,
    setOrigin,
    setDestination,
    setDepartureDate,
    setFixedTime,
    swapLocations,
    setSeatsNeeded,
  } = useTripSearchStore();

  const [tripType, setTripType] = useState<TripType>('single');
  const [selectedDays, setSelectedDays] = useState<string[]>(['T2', 'T3', 'T4', 'T5', 'T6']);
  const [vehicleType, setVehicleType] = useState<VehicleType>('Ôtô 4 chỗ');
  const [isVehicleModalOpen, setVehicleModalOpen] = useState(false);
  const [mapPickerTarget, setMapPickerTarget] = useState<'origin' | 'destination' | null>(null);

  // ── Duration State for Recurring Trip ──
  const today = useMemo(() => new Date(), []);
  const [durationStartDate, setDurationStartDate] = useState<Date>(today);
  const [durationEndDate, setDurationEndDate] = useState<Date>(() => addMonths(today, 1));
  const [isCalendarModalOpen, setCalendarModalOpen] = useState(false);

  // ── Departure Date Picker (Ngày đi) ──
  const [isDatePickerOpen, setDatePickerOpen] = useState(false);
  const [datePickerViewDate, setDatePickerViewDate] = useState<Date>(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );

  // ── Fixed Time Picker (Giờ đón / Giờ đón cố định) ──
  const [isTimePickerOpen, setTimePickerOpen] = useState(false);

  // Temporary date selection while modal is open
  const [tempStartDate, setTempStartDate] = useState<Date>(today);
  const [tempEndDate, setTempEndDate] = useState<Date | null>(() => addMonths(today, 1));
  const [calendarViewDate, setCalendarViewDate] = useState<Date>(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );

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

  const closeVehicleModal = useCallback(() => setVehicleModalOpen(false), []);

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

  const handlePresetMonthRange = useCallback(
    (months: number) => {
      const start = today;
      const end = addMonths(today, months);
      setTempStartDate(start);
      setTempEndDate(end);
      setCalendarViewDate(new Date(start.getFullYear(), start.getMonth(), 1));
    },
    [today],
  );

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

  const handleSearch = useCallback(() => {
    router.push('/(tabs)/trip-search-results');
  }, [router]);

  // ── Departure Date Picker (Ngày đi) ──
  const openDatePicker = useCallback(() => {
    const initialDate = departureDate ? new Date(departureDate) : new Date();
    setDatePickerViewDate(new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));
    setDatePickerOpen(true);
  }, [departureDate]);

  const closeDatePicker = useCallback(() => setDatePickerOpen(false), []);

  const datePickerPrevMonth = useCallback(() => {
    setDatePickerViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  }, []);

  const datePickerNextMonth = useCallback(() => {
    setDatePickerViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  }, []);

  const confirmDepartureDate = useCallback(
    (selected: Date) => {
      const yyyy = selected.getFullYear();
      const mm = String(selected.getMonth() + 1).padStart(2, '0');
      const dd = String(selected.getDate()).padStart(2, '0');
      setDepartureDate(`${yyyy}-${mm}-${dd}`);
      setDatePickerOpen(false);
    },
    [setDepartureDate],
  );

  // ── Fixed Time Picker (Giờ đón / Giờ đón cố định) ──
  const openTimePicker = useCallback(() => setTimePickerOpen(true), []);
  const closeTimePicker = useCallback(() => setTimePickerOpen(false), []);

  const confirmFixedTime = useCallback(
    (time: string) => {
      setFixedTime(time);
      setTimePickerOpen(false);
    },
    [setFixedTime],
  );

  const departureDateValue = useMemo(
    () => (departureDate ? new Date(departureDate) : new Date()),
    [departureDate],
  );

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
