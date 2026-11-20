import { useState, useCallback, useMemo } from 'react';
import { Alert } from 'react-native';
import { useApolloClient } from '@apollo/client/react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { COMPUTE_ROUTE } from '@/graphql/queries/routing.queries';
import { preloadGoongPreviewStyle } from '@/utils/goong-style-cache';
import { useTripSearchStore, RecentSearch, MOTORBIKE_MAX_SEATS } from '@/stores/use-search-store';
import { useFixedSchedulesStore, FixedSchedule } from '@/stores/use-fixed-schedules-store';
import { WEEKDAYS, WEEK_DAYS } from '@/lib/format-days';
import { MapLocation } from '@/constants/map-locations';
import {
  calendarDayInHorizon,
  firstRecurringDayKey,
  isWithinTripHorizon,
  tripDayOptions,
} from '@/lib/trip-calendar';
import { combineVietnamDateTime } from '@/lib/publish-trip-schedule';

/** Seat cap for a passenger search; a motorbike search is capped at MOTORBIKE_MAX_SEATS. */
export const MAX_SEATS = 4;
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

function isSamePoint(a: MapLocation | undefined, b: MapLocation): boolean {
  return !!a && a.latitude === b.latitude && a.longitude === b.longitude;
}

export function useTripSearch() {
  const router = useRouter();
  const apolloClient = useApolloClient();
  // Opened from a "Tuyến bạn hay đi" shortcut on Home: route + time are
  // already in the store, this only restores the recurring part.
  const { scheduleId } = useLocalSearchParams<{ scheduleId?: string }>();
  const {
    origin,
    destination,
    departureDate,
    fixedTime,
    seatsNeeded,
    vehicleFilter,
    recentSearches,
    setOrigin,
    setDestination,
    setDepartureDate,
    setFixedTime,
    swapLocations,
    setSeatsNeeded,
    setVehicleFilter,
    addRecentSearch,
    applyRecentSearch,
  } = useTripSearchStore();
  const maxSeats = vehicleFilter === 'MOTORBIKE' ? MOTORBIKE_MAX_SEATS : MAX_SEATS;
  const fixedSchedules = useFixedSchedulesStore((state) => state.schedules);
  const addFixedSchedule = useFixedSchedulesStore((state) => state.addSchedule);

  const departureDateValue = useMemo(() => parseLocalDate(departureDate), [departureDate]);

  // ── "Định kỳ" toggle (works like "Khứ hồi": switching it on reveals one extra block) ──
  const [initialSchedule] = useState(() => fixedSchedules.find((s) => s.id === scheduleId));
  const [isRecurring, setRecurring] = useState(!!initialSchedule);
  const [selectedDays, setSelectedDays] = useState<string[]>(
    () => initialSchedule?.days ?? WEEKDAYS,
  );
  const [recurringEndDate, setRecurringEndDate] = useState<Date>(() =>
    parseLocalDate(tripDayOptions()[7].key),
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

  // "Từ <ngày>" must be one of the chosen weekdays: picking T3–T5 on a Friday moves the start to
  // the next Tuesday instead of leaving a Friday the series never runs on.
  const alignStartToDays = useCallback(
    (days: string[]) => {
      if (days.length === 0 || days.includes(WEEK_DAYS[departureDateValue.getDay()])) return;
      const startKey = firstRecurringDayKey(departureDate, days);
      if (!startKey || startKey === departureDate) return;
      setDepartureDate(startKey);
      if (recurringEndDate.getTime() <= parseLocalDate(startKey).getTime()) {
        setRecurringEndDate(parseLocalDate(tripDayOptions()[7].key));
      }
    },
    [departureDate, departureDateValue, recurringEndDate, setDepartureDate],
  );

  const toggleDay = useCallback(
    (day: string) => {
      const next = selectedDays.includes(day)
        ? selectedDays.filter((d) => d !== day)
        : [...selectedDays, day];
      setSelectedDays(next);
      if (isRecurring) alignStartToDays(next);
    },
    [selectedDays, isRecurring, alignStartToDays],
  );

  // ── Recurring ──
  const toggleRecurring = useCallback(
    (value: boolean, days: string[] = selectedDays) => {
      setRecurring(value);
      // Keep the end date after the start date when the user moved "Ngày đi" forward.
      if (value && recurringEndDate.getTime() <= departureDateValue.getTime()) {
        setRecurringEndDate(parseLocalDate(tripDayOptions()[7].key));
      }
      if (value) alignStartToDays(days);
    },
    [recurringEndDate, departureDateValue, selectedDays, alignStartToDays],
  );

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
      if (!calendarDayInHorizon(selected)) {
        Alert.alert(
          'Ngày không hợp lệ',
          'Chỉ được tìm chuyến từ hôm nay đến hết 7 ngày tiếp theo.',
        );
        return;
      }
      if (datePickerTarget === 'end') {
        if (selected.getTime() <= departureDateValue.getTime()) {
          Alert.alert('Ngày không hợp lệ', 'Ngày kết thúc phải sau ngày bắt đầu.');
          return;
        }
        setRecurringEndDate(selected);
      } else {
        // An explicitly picked start day joins the recurring days instead of being moved away.
        const pickedDay = WEEK_DAYS[selected.getDay()];
        if (isRecurring) {
          setSelectedDays((prev) => (prev.includes(pickedDay) ? prev : [...prev, pickedDay]));
        }
        setDepartureDate(toLocalDateString(selected));
        if (recurringEndDate.getTime() <= selected.getTime()) {
          setRecurringEndDate(parseLocalDate(tripDayOptions()[7].key));
        }
      }
      setDatePickerTarget(null);
    },
    [datePickerTarget, departureDateValue, recurringEndDate, setDepartureDate, isRecurring],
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
    if (seatsNeeded < maxSeats) setSeatsNeeded(seatsNeeded + 1);
  }, [seatsNeeded, maxSeats, setSeatsNeeded]);

  // ── Quick picks below the form ──
  const selectRecentSearch = useCallback(
    (recent: RecentSearch) => applyRecentSearch(recent),
    [applyRecentSearch],
  );

  // A fixed schedule fills the whole form: route (when saved), time and recurring days.
  const selectFixedSchedule = useCallback(
    (schedule: FixedSchedule) => {
      if (schedule.origin) setOrigin(schedule.origin);
      if (schedule.destination) setDestination(schedule.destination);
      setFixedTime(schedule.time);
      setSelectedDays(schedule.days);
      toggleRecurring(true, schedule.days);
    },
    [setOrigin, setDestination, setFixedTime, toggleRecurring],
  );

  // ── ⭐ Save route as a fixed schedule (named automatically) ──
  const autoScheduleTitle = `${origin?.label ?? ''} → ${destination?.label ?? ''}`;
  const isSavedSchedule = fixedSchedules.some(
    (s) =>
      s.time === fixedTime &&
      (s.origin && s.destination && origin && destination
        ? isSamePoint(s.origin, origin) && isSamePoint(s.destination, destination)
        : s.title === autoScheduleTitle),
  );

  const saveAsFixedSchedule = useCallback(() => {
    if (!origin || !destination) {
      Alert.alert('Thiếu địa điểm', 'Vui lòng chọn điểm đón và điểm đến.');
      return;
    }
    if (isSavedSchedule) {
      Alert.alert('Đã lưu', 'Tuyến này đã có trong Lịch cố định.');
      return;
    }
    const days = isRecurring ? selectedDays : [WEEK_DAYS[departureDateValue.getDay()]];
    if (days.length === 0) {
      Alert.alert('Thiếu ngày lặp lại', 'Vui lòng chọn ít nhất 1 ngày trong tuần.');
      return;
    }
    addFixedSchedule({ title: autoScheduleTitle, time: fixedTime, days, origin, destination });
    Alert.alert('Đã lưu', 'Tuyến đã được thêm vào Lịch cố định.');
  }, [
    isSavedSchedule,
    isRecurring,
    selectedDays,
    departureDateValue,
    addFixedSchedule,
    autoScheduleTitle,
    fixedTime,
    origin,
    destination,
  ]);

  // ── Search ──
  const isSameLocation =
    !!origin &&
    !!destination &&
    origin.latitude === destination.latitude &&
    origin.longitude === destination.longitude;

  const handleSearch = useCallback(
    (options?: { isEditingLocation?: boolean }) => {
      if (!origin || !destination) {
        Alert.alert('Thiếu địa điểm', 'Vui lòng chọn điểm đón và điểm đến.');
        return;
      }
      if (options?.isEditingLocation) {
        Alert.alert(
          'Chưa chọn xong địa điểm',
          'Hãy chọn điểm đón/điểm đến từ danh sách gợi ý hoặc bản đồ, rồi thử lại.',
        );
        return;
      }
      if (isSameLocation) {
        Alert.alert(
          'Điểm đón trùng điểm đến',
          'Vui lòng chọn điểm đến khác điểm đón. Gõ xong phải bấm chọn một gợi ý — chỉ gõ text không được lưu.',
        );
        return;
      }
      if (isRecurring && selectedDays.length === 0) {
        Alert.alert('Thiếu ngày lặp lại', 'Vui lòng chọn ít nhất 1 ngày trong tuần.');
        return;
      }
      const departure = combineVietnamDateTime(departureDateValue, fixedTime);
      if (!departure || !isWithinTripHorizon(departure)) {
        Alert.alert(
          'Ngày không hợp lệ',
          'Chỉ được tìm chuyến từ hôm nay đến hết 7 ngày tiếp theo.',
        );
        return;
      }
      addRecentSearch();
      preloadGoongPreviewStyle();
      void apolloClient.query({
        query: COMPUTE_ROUTE,
        variables: {
          origin: { latitude: origin.latitude, longitude: origin.longitude },
          destination: { latitude: destination.latitude, longitude: destination.longitude },
        },
        fetchPolicy: 'cache-first',
      });
      router.push('/trip-search-results');
    },
    [
      isSameLocation,
      isRecurring,
      selectedDays,
      addRecentSearch,
      router,
      apolloClient,
      origin,
      destination,
      departureDateValue,
      fixedTime,
    ],
  );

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
    limitDatePickerToTripHorizon: true,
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
    maxSeats,
    vehicleFilter,
    setVehicleFilter,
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
