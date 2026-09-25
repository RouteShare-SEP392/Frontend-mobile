import { useState, useCallback, useMemo } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTripSearchStore, RecentSearch } from '@/stores/use-search-store';
import { useFixedSchedulesStore, FixedSchedule } from '@/stores/use-fixed-schedules-store';
import { WEEKDAYS, WEEK_DAYS } from '@/lib/format-days';

/** Seat cap for a passenger search — no vehicle filter on the form, results screen filters by free seats. */
export const MAX_SEATS = 4;
/** Default length of a recurring search ("Định kỳ") when first switched on. */
const DEFAULT_RECURRING_DAYS = 28;
const DAY_MS = 1000 * 60 * 60 * 24;

type DatePickerTarget = 'departure' | 'end';

/** Parses "YYYY-MM-DD" as a LOCAL date (`new Date(str)` would parse it as UTC). */
function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function toLocalDateString(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** "T6, 25/09" — WEEK_DAYS index 0 is Sunday ("CN"). */
function formatShortDate(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${WEEK_DAYS[date.getDay()]}, ${dd}/${mm}`;
}

export function formatDateDMY(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${date.getFullYear()}`;
}

export function useTripSearch() {
  const router = useRouter();
  const {
    origin,
    destination,
    departureDate,
    fixedTime,
    seatsNeeded,
    recentSearches,
    setDepartureDate,
    setFixedTime,
    swapLocations,
    setSeatsNeeded,
    addRecentSearch,
    applyRecentSearch,
  } = useTripSearchStore();
  const fixedSchedules = useFixedSchedulesStore((state) => state.schedules);
  const addFixedSchedule = useFixedSchedulesStore((state) => state.addSchedule);

  const departureDateValue = useMemo(() => parseLocalDate(departureDate), [departureDate]);

  // ── "Định kỳ" toggle (works like "Khứ hồi": switching it on reveals one extra block) ──
  const [isRecurring, setRecurring] = useState(false);
  const [selectedDays, setSelectedDays] = useState<string[]>(WEEKDAYS);
  const [recurringEndDate, setRecurringEndDate] = useState<Date>(() =>
    addDays(departureDateValue, DEFAULT_RECURRING_DAYS),
  );

  // ── Pickers ──
  const [datePickerTarget, setDatePickerTarget] = useState<DatePickerTarget | null>(null);
  const [datePickerViewDate, setDatePickerViewDate] = useState<Date>(
    () => new Date(departureDateValue.getFullYear(), departureDateValue.getMonth(), 1),
  );
  const [isTimePickerOpen, setTimePickerOpen] = useState(false);

  const departureDateLabel = useMemo(
    () => formatShortDate(departureDateValue),
    [departureDateValue],
  );
  const recurringEndDateLabel = formatDateDMY(recurringEndDate);
  const recurringWeeks = Math.max(
    1,
    Math.round((recurringEndDate.getTime() - departureDateValue.getTime()) / (DAY_MS * 7)),
  );

  // ── Recurring ──
  const toggleRecurring = useCallback(
    (value: boolean) => {
      setRecurring(value);
      // Keep the end date after the start date when the user moved "Ngày đi" forward.
      if (value && recurringEndDate.getTime() <= departureDateValue.getTime()) {
        setRecurringEndDate(addDays(departureDateValue, DEFAULT_RECURRING_DAYS));
      }
    },
    [recurringEndDate, departureDateValue],
  );

  const toggleDay = useCallback((day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  }, []);

  // ── Date picker (shared by "Ngày đi" and "Đến ngày") ──
  const openDatePickerFor = useCallback((target: DatePickerTarget, date: Date) => {
    setDatePickerViewDate(new Date(date.getFullYear(), date.getMonth(), 1));
    setDatePickerTarget(target);
  }, []);

  const openDepartureDatePicker = useCallback(
    () => openDatePickerFor('departure', departureDateValue),
    [openDatePickerFor, departureDateValue],
  );

  const openEndDatePicker = useCallback(
    () => openDatePickerFor('end', recurringEndDate),
    [openDatePickerFor, recurringEndDate],
  );

  const closeDatePicker = useCallback(() => setDatePickerTarget(null), []);

  const datePickerPrevMonth = useCallback(() => {
    setDatePickerViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  }, []);

  const datePickerNextMonth = useCallback(() => {
    setDatePickerViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  }, []);

  const confirmDate = useCallback(
    (selected: Date) => {
      if (datePickerTarget === 'end') {
        if (selected.getTime() <= departureDateValue.getTime()) {
          Alert.alert('Ngày không hợp lệ', 'Ngày kết thúc phải sau ngày bắt đầu.');
          return;
        }
        setRecurringEndDate(selected);
      } else {
        setDepartureDate(toLocalDateString(selected));
        if (recurringEndDate.getTime() <= selected.getTime()) {
          setRecurringEndDate(addDays(selected, DEFAULT_RECURRING_DAYS));
        }
      }
      setDatePickerTarget(null);
    },
    [datePickerTarget, departureDateValue, recurringEndDate, setDepartureDate],
  );

  const datePickerSelectedDate = datePickerTarget === 'end' ? recurringEndDate : departureDateValue;

  // ── Time picker ──
  const openTimePicker = useCallback(() => setTimePickerOpen(true), []);
  const closeTimePicker = useCallback(() => setTimePickerOpen(false), []);
  const confirmTime = useCallback(
    (time: string) => {
      setFixedTime(time);
      setTimePickerOpen(false);
    },
    [setFixedTime],
  );

  // ── Seats ──
  const handleDecrement = useCallback(() => {
    if (seatsNeeded > 1) setSeatsNeeded(seatsNeeded - 1);
  }, [seatsNeeded, setSeatsNeeded]);

  const handleIncrement = useCallback(() => {
    if (seatsNeeded < MAX_SEATS) setSeatsNeeded(seatsNeeded + 1);
  }, [seatsNeeded, setSeatsNeeded]);

  // ── Quick picks below the form ──
  const selectRecentSearch = useCallback(
    (recent: RecentSearch) => applyRecentSearch(recent),
    [applyRecentSearch],
  );

  // Fixed schedules only hold time + weekdays (no route) — they fill the recurring part.
  const selectFixedSchedule = useCallback(
    (schedule: FixedSchedule) => {
      setFixedTime(schedule.time);
      setSelectedDays(schedule.days);
      toggleRecurring(true);
    },
    [setFixedTime, toggleRecurring],
  );

  // ── ⭐ Save route as a fixed schedule (named automatically) ──
  const autoScheduleTitle = `${origin.label} → ${destination.label}`;
  const isSavedSchedule = fixedSchedules.some(
    (s) => s.title === autoScheduleTitle && s.time === fixedTime,
  );

  const saveAsFixedSchedule = useCallback(() => {
    if (isSavedSchedule) {
      Alert.alert('Đã lưu', 'Tuyến này đã có trong Lịch cố định.');
      return;
    }
    const days = isRecurring ? selectedDays : [WEEK_DAYS[departureDateValue.getDay()]];
    if (days.length === 0) {
      Alert.alert('Thiếu ngày lặp lại', 'Vui lòng chọn ít nhất 1 ngày trong tuần.');
      return;
    }
    addFixedSchedule({ title: autoScheduleTitle, time: fixedTime, days });
    Alert.alert('Đã lưu', 'Tuyến đã được thêm vào Lịch cố định.');
  }, [
    isSavedSchedule,
    isRecurring,
    selectedDays,
    departureDateValue,
    addFixedSchedule,
    autoScheduleTitle,
    fixedTime,
  ]);

  // ── Search ──
  const isSameLocation =
    origin.latitude === destination.latitude && origin.longitude === destination.longitude;

  const handleSearch = useCallback(() => {
    if (isSameLocation) {
      Alert.alert('Điểm đón trùng điểm đến', 'Vui lòng chọn điểm đến khác điểm đón.');
      return;
    }
    if (isRecurring && selectedDays.length === 0) {
      Alert.alert('Thiếu ngày lặp lại', 'Vui lòng chọn ít nhất 1 ngày trong tuần.');
      return;
    }
    addRecentSearch();
    router.push('/(tabs)/trip-search-results');
  }, [isSameLocation, isRecurring, selectedDays, addRecentSearch, router]);

  const goBack = useCallback(() => router.back(), [router]);

  return {
    origin,
    destination,
    swapLocations,
    departureDateLabel,
    fixedTime,
    isRecurring,
    toggleRecurring,
    selectedDays,
    toggleDay,
    recurringEndDateLabel,
    recurringWeeks,
    openDepartureDatePicker,
    openEndDatePicker,
    isDatePickerOpen: datePickerTarget !== null,
    datePickerSelectedDate,
    datePickerViewDate,
    datePickerPrevMonth,
    datePickerNextMonth,
    confirmDate,
    closeDatePicker,
    isTimePickerOpen,
    openTimePicker,
    closeTimePicker,
    confirmTime,
    seatsNeeded,
    handleDecrement,
    handleIncrement,
    recentSearches,
    fixedSchedules,
    selectRecentSearch,
    selectFixedSchedule,
    isSavedSchedule,
    saveAsFixedSchedule,
    canSearch: !isSameLocation,
    handleSearch,
    goBack,
  };
}
