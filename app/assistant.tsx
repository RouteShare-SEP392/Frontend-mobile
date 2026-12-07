import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ArrowLeft,
  ArrowUp,
  ChevronRight,
  CalendarDays,
  Clock3,
  History,
  MapPin,
  Mic,
  Pencil,
  Route,
  Search,
  Sparkles,
  Users,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  cancelAnimation,
  ReduceMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { AssistantMark } from '@/components/assistant/assistant-mark';
import { AssistantMessageBubble } from '@/components/assistant/assistant-message-bubble';
import { AssistantPublicationPreview } from '@/components/assistant/assistant-publication-preview';
import { VehicleThumb, vehicleTypeLabel } from '@/components/common/vehicle-summary';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { useAuth } from '@/context/auth.context';
import { useAiAssistant } from '@/hooks/use-ai-assistant';
import { useAssistantDictation } from '@/hooks/use-assistant-dictation';
import { EstimatedFare } from '@/components/fare-breakdown/estimated-fare';
import { formatVietnamDisplayTimestamp, formatVietnamTimeHm } from '@/lib/trip-calendar';
import { Badge, RecurringBadge } from '@/components/ui/primitives';
import { BookingStatusBadge } from '@/components/trips/booking-status-badge';
import { TripHistoryHeading } from '@/components/trips/trip-history-heading';
import { useTripSearchStore } from '@/stores/use-search-store';

function AssistantProgress({ label }: { label: string }) {
  const opacity = useSharedValue(1);
  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.65, { duration: 700 }),
      -1,
      true,
      undefined,
      ReduceMotion.System,
    );
    return () => cancelAnimation(opacity);
  }, [opacity]);

  return (
    <View className="flex-row items-center gap-2" accessibilityLiveRegion="polite">
      <Icon icon={Sparkles} tone="primary" size="sm" />
      <Animated.Text className="shrink text-muted" style={{ opacity }}>
        {label}
      </Animated.Text>
    </View>
  );
}

function placeName(label: string, detail?: string | null) {
  const suffix = detail?.trim();
  if (!suffix) return label;
  const ending = `, ${suffix}`;
  return label.toLocaleLowerCase('vi').endsWith(ending.toLocaleLowerCase('vi'))
    ? label.slice(0, -ending.length).trim()
    : label;
}

export default function AssistantScreen() {
  const { user } = useAuth();
  return <AssistantChat key={user?.id ?? ''} owner={user?.id ?? ''} />;
}

function AssistantChat({ owner }: { owner: string }) {
  const router = useRouter();
  const { width, fontScale } = useWindowDimensions();
  const stackActions = width < 40 + 320 * fontScale;
  const [focused, setFocused] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const followLatest = useRef(true);
  const composer = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [text, setText] = useState('');
  const dictation = useAssistantDictation(focused);
  const dictating = dictation.status !== 'idle';
  const [selectionError, setSelectionError] = useState<string>();
  const {
    available,
    conversation,
    busy,
    busyLabel,
    error,
    send,
    selectPlace,
    addPublicationStop,
    sendBookingAction,
    startNew,
    validateResult,
  } = useAiAssistant(owner);
  const [dismissedPreview, setDismissedPreview] = useState<string>();
  const [publishedPreview, setPublishedPreview] = useState<string>();
  const preview = conversation?.publicationPreview;
  const messages = conversation?.messages ?? [];
  const latestMessageId = messages[messages.length - 1]?.id;
  useEffect(() => {
    if (!focused || !latestMessageId) return;
    followLatest.current = true;
    const frame = requestAnimationFrame(() => scroll.current?.scrollToEnd({ animated: false }));
    return () => cancelAnimationFrame(frame);
  }, [focused, latestMessageId]);
  const choices = conversation?.placeChoices;
  const choiceId = conversation?.choiceId;
  const results = conversation?.results;
  const resultSetId = conversation?.resultSetId;
  const [pagination, setPagination] = useState<{ id: typeof resultSetId; page: number }>();
  const pageSize = 3;
  const pageCount = Math.ceil((results?.length ?? 0) / pageSize);
  const page = pagination && pagination.id === resultSetId ? pagination.page : 0;
  const criteria = conversation?.criteria;
  const bookingPrompt = conversation?.bookingReadPrompt;
  const bookingPage = conversation?.bookingReadPage;
  const [historyReveal, setHistoryReveal] = useState<{
    source: typeof bookingPage;
    count: number;
  }>();
  const historyCount = historyReveal?.source === bookingPage ? (historyReveal?.count ?? 3) : 3;
  const driverCards = (bookingPage?.driverItems ?? []).map((trip) => ({
    key: 'driver:' + trip.tripId,
    role: 'Tài xế',
    origin: trip.originLabel,
    destination: trip.destinationLabel,
    at: trip.departureTime,
    seats: trip.seatsOffered,
    recurring: trip.isRecurringTrip,
    status: trip.status,
    bookingStatus: undefined,
    onOpen: () => router.push({ pathname: '/published-trip-detail', params: { id: trip.tripId } }),
  }));
  const passengerCards = (bookingPage?.items ?? []).map((booking) => ({
    key: 'passenger:' + booking.bookingId,
    role: 'Hành khách',
    origin: booking.pickupLabel,
    destination: booking.dropoffLabel,
    at: booking.plannedPickupTime,
    seats: booking.seatsBooked,
    recurring: booking.isRecurringTrip,
    status: undefined,
    bookingStatus: booking.status,
    onOpen: () => router.push({ pathname: '/booking/[id]', params: { id: booking.bookingId } }),
  }));
  const tripCards = [...driverCards, ...passengerCards];
  const isHistory = bookingPage?.scope === 'HISTORY';
  const visibleCards = isHistory
    ? tripCards.sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, historyCount)
    : tripCards;
  const canRevealHistory = isHistory && historyCount < tripCards.length;
  const viewingBookings = Boolean(bookingPrompt || bookingPage);
  const openBookingPreview = async (tripId: string) => {
    const { pickup, destination, seatsNeeded } = criteria ?? {};
    if (!pickup || !destination || !seatsNeeded) return false;
    if (!(await validateResult(tripId, conversation?.resultSetId))) return false;
    const match = results?.find((result) => result.tripId === tripId);
    router.push({
      pathname: '/booking/review',
      params: {
        tripId,
        source: 'assistant',
        pickupLabel: pickup.label,
        pickupLat: String(pickup.latitude),
        pickupLng: String(pickup.longitude),
        dropoffLabel: destination.label,
        dropoffLat: String(destination.latitude),
        dropoffLng: String(destination.longitude),
        seats: String(seatsNeeded),
        pickupTripLegId: match?.pickupTripLegId ?? undefined,
        pickupFraction: match?.pickupFraction ?? undefined,
        dropoffTripLegId: match?.dropoffTripLegId ?? undefined,
        dropoffFraction: match?.dropoffFraction ?? undefined,
      },
    });
    return true;
  };
  const submit = async () => {
    if (busy || dictating) return;
    setSelectionError(undefined);
    const command = text.trim();
    const currentResults =
      !viewingBookings && !conversation?.awaitingSearchAnswer ? results : undefined;
    const selection =
      /^(?:(?:đặt|mở|xem|chọn)\s+)?chuyến\s+(?:(?:thứ|số)\s+)?(\d+)\s*[.!?]?$/iu.exec(command);
    const firstTrip =
      /^(?:(?:đặt|mở|xem|chọn|đăng\s+k[íý])\s+)?chuyến\s+đầu(?:\s+tiên)?\s*[.!?]?$/iu.test(
        command.normalize('NFC'),
      );
    const unspecified = /^(?:đặt|mở|xem|chọn)\s+chuyến(?:\s+(?:này|đó))?\s*[.!?]?$/iu.test(command);
    const unclearReference = /^chuyến\s+(?:này|đó)[.!?]?$/iu.test(command);
    const reference =
      /^(?:(?:đặt|mở|xem|chọn)\s+chuyến|chuyến|cái)\s+(\d{1,2})(?:\s*h\s*|:)(\d{2})(?:\s+của\s+(.+?))?[.!?]?$/iu.exec(
        command,
      );
    if (reference && currentResults?.length) {
      const [, hours, minutes, driver] = reference;
      const time = `${hours.padStart(2, '0')}:${minutes}`;
      const normalize = (value: string) =>
        value.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi');
      const matches = currentResults.flatMap((trip, index) =>
        formatVietnamTimeHm(trip.plannedPickupTime) === time &&
        (!driver || normalize(trip.driverName ?? '') === normalize(driver))
          ? [{ trip, number: index + 1 }]
          : [],
      );
      if (matches.length === 1) {
        if (await openBookingPreview(matches[0].trip.tripId)) setText('');
      } else if (matches.length > 1) {
        setSelectionError(
          `Có nhiều chuyến lúc ${time}. Bạn muốn xem chuyến số ${matches.map((match) => match.number).join(' hay ')}?`,
        );
      } else {
        setSelectionError(
          'Mình chưa tìm thấy chuyến khớp giờ và tên bạn nhập. Bạn muốn xem chuyến số mấy?',
        );
      }
      return;
    }
    if (selection || firstTrip || unspecified || (unclearReference && currentResults?.length)) {
      const number = firstTrip ? 1 : selection ? Number(selection[1]) : undefined;
      const trip =
        number && Number.isSafeInteger(number) ? currentResults?.[number - 1] : undefined;
      if (trip) {
        if (await openBookingPreview(trip.tripId)) setText('');
      } else if (currentResults?.length) {
        setSelectionError(
          `Bạn muốn xem chuyến nào? Chọn số từ 1 đến ${currentResults.length}, ví dụ “Chuyến 1”.`,
        );
      } else {
        setSelectionError('Hãy tìm chuyến trước rồi chọn số trên thẻ chuyến.');
      }
      return;
    }
    if (await send(text)) setText('');
  };
  const reviseCriteria = (prompt: string) => {
    setText(prompt);
    composer.current?.focus();
  };

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <View className="flex-row items-center gap-3 border-b border-border px-4 py-2">
        <Pressable
          onPress={() => router.back()}
          className="min-h-11 min-w-11 items-center justify-center rounded-full bg-surface-muted"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <Icon icon={ArrowLeft} />
        </Pressable>
        <AssistantMark />
        <Text accessibilityRole="header" className="flex-1 text-lg font-bold text-ink">
          Trợ lý AI
        </Text>
        {available && (
          <Pressable
            accessibilityRole="button"
            disabled={busy || dictating}
            className="min-h-11 max-w-[35%] shrink justify-center px-2"
            onPress={async () => {
              if (await startNew()) setText('');
            }}
          >
            <Text className="font-semibold text-primary">Chat mới</Text>
          </Pressable>
        )}
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1, minHeight: 0 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scroll}
          style={{ flex: 1, minHeight: 0 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          scrollEventThrottle={32}
          onScrollBeginDrag={() => {
            followLatest.current = false;
          }}
          onScroll={({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }) => {
            followLatest.current =
              contentSize.height - layoutMeasurement.height - contentOffset.y <= 40;
          }}
          onContentSizeChange={() => {
            if (messages.length && followLatest.current) {
              scroll.current?.scrollToEnd({ animated: false });
            }
          }}
          contentContainerClassName="gap-5 px-5 py-6"
        >
          {!messages.length && (
            <View className="items-start gap-3">
              <Text accessibilityRole="header" className="text-2xl font-bold text-ink">
                Bạn muốn mình giúp gì?
              </Text>
              <Text className="text-base text-muted">
                {available
                  ? 'Bạn có thể nhập “Tìm hai ghế đi Biên Hòa” để bắt đầu.'
                  : 'Chat chưa khả dụng. Bạn có thể tìm chuyến hoặc xem lịch sử ngay trong RouteShare.'}
              </Text>
            </View>
          )}
          {messages.map((message) => (
            <AssistantMessageBubble key={message.id} role={message.role} text={message.text} />
          ))}
          {!viewingBookings && choiceId && Boolean(choices?.length) && (
            <View className="gap-2">
              {choices?.map((place) => (
                <Pressable
                  key={place.placeId}
                  accessibilityRole="button"
                  disabled={busy}
                  onPress={() => {
                    void selectPlace(choiceId, place.placeId);
                  }}
                  className="min-h-11 justify-center rounded-xl border border-border bg-surface px-3 py-2 active:bg-surface-muted disabled:opacity-50"
                >
                  <Text className="text-base text-ink">{place.label}</Text>
                </Pressable>
              ))}
            </View>
          )}
          {!viewingBookings && results && criteria && (
            <View className="gap-3 rounded-3xl border border-border bg-surface-muted p-3">
              <View className="overflow-hidden rounded-2xl border border-border bg-surface">
                <View className="flex-row gap-3 px-4 py-4">
                  <View className="items-center pt-1" accessible={false}>
                    <View className="h-2.5 w-2.5 rounded-full bg-primary" />
                    <View className="my-1 h-6 w-px bg-border" />
                    <Icon icon={MapPin} tone="danger" size="sm" strokeWidth={2.5} />
                  </View>
                  <View className="flex-1 gap-2">
                    {!!criteria.pickupText && (
                      <View>
                        <Text className="font-semibold text-ink" numberOfLines={2}>
                          {placeName(
                            criteria.pickup?.label ?? criteria.pickupText,
                            criteria.pickup?.detail,
                          )}
                        </Text>
                        {!!criteria.pickup?.detail && (
                          <Text className="mt-0.5 text-sm text-muted" numberOfLines={1}>
                            {criteria.pickup.detail}
                          </Text>
                        )}
                      </View>
                    )}
                    {!!criteria.destinationText && (
                      <View>
                        <Text className="font-semibold text-ink" numberOfLines={2}>
                          {placeName(
                            criteria.destination?.label ?? criteria.destinationText,
                            criteria.destination?.detail,
                          )}
                        </Text>
                        {!!criteria.destination?.detail && (
                          <Text className="mt-0.5 text-sm text-muted" numberOfLines={1}>
                            {criteria.destination.detail}
                          </Text>
                        )}
                      </View>
                    )}
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Sửa tiêu chí tìm chuyến"
                    disabled={busy}
                    onPress={() => composer.current?.focus()}
                    className="h-10 w-10 items-center justify-center rounded-full active:bg-surface-muted disabled:opacity-50"
                  >
                    <Icon icon={Pencil} tone="subtle" size="sm" />
                  </Pressable>
                </View>
                <View className="flex-row items-center gap-4 border-t border-border px-4 py-3">
                  {!!criteria.departureText && (
                    <View className="flex-1 flex-row items-center gap-2">
                      <Icon icon={Clock3} tone="subtle" size="sm" />
                      <Text className="flex-1 text-sm text-muted">
                        Giờ mong muốn ·{' '}
                        {Number.isFinite(Date.parse(criteria.departureText))
                          ? formatVietnamDisplayTimestamp(criteria.departureText)
                          : criteria.departureText}
                      </Text>
                    </View>
                  )}
                  {!!criteria.seatsNeeded && (
                    <View className="flex-row items-center gap-2">
                      <Icon icon={Users} tone="subtle" size="sm" />
                      <Text className="text-sm text-muted">{criteria.seatsNeeded} ghế</Text>
                    </View>
                  )}
                </View>
              </View>
              {!results.length && (
                <View className="gap-3 rounded-2xl border border-border bg-surface-muted p-4">
                  <View className="flex-row items-start gap-3">
                    <View className="h-10 w-10 items-center justify-center rounded-full bg-surface">
                      <Icon icon={Search} tone="primary" size="md" />
                    </View>
                    <View className="flex-1 gap-1">
                      <Text className="font-semibold text-ink">Không tìm thấy chuyến phù hợp</Text>
                      <Text className="text-sm leading-5 text-muted">
                        Thử thay đổi một tiêu chí để tìm thêm chuyến.
                      </Text>
                    </View>
                  </View>
                  <View className="flex-row flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onPress={() => reviseCriteria('Đổi giờ đi thành ')}
                    >
                      Đổi giờ đi
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onPress={() => reviseCriteria('Đổi số ghế thành ')}
                    >
                      Đổi số ghế
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onPress={() => reviseCriteria('Đổi điểm đón thành ')}
                    >
                      Đổi điểm đón
                    </Button>
                  </View>
                </View>
              )}
              {results.slice(page * pageSize, (page + 1) * pageSize).map((trip, index) => {
                const vehicle = [trip.vehicleModel, vehicleTypeLabel(trip.vehicleType)]
                  .filter(Boolean)
                  .join(' · ');
                const canOpen = Boolean(
                  criteria.pickup && criteria.destination && criteria.seatsNeeded,
                );
                return (
                  <Pressable
                    key={trip.tripId}
                    accessibilityRole="button"
                    accessibilityHint="Mở màn hình xem trước đặt chỗ"
                    disabled={busy || !canOpen}
                    onPress={() => void openBookingPreview(trip.tripId)}
                    className="gap-2 rounded-2xl border border-border bg-surface p-3 active:bg-surface-muted"
                  >
                    <View className="flex-row items-start justify-between gap-3">
                      <View className="min-w-0 flex-1 gap-1">
                        <Text className="font-semibold text-ink">
                          {page * pageSize + index + 1}. {trip.driverName || 'Chuyến đi'}
                        </Text>
                        <View className="flex-row flex-wrap items-center gap-x-2">
                          {typeof trip.driverRating === 'number' && (
                            <Text className="text-sm font-semibold text-primary">
                              ★ {trip.driverRating.toFixed(1)}
                            </Text>
                          )}
                          {typeof trip.driverCompletedTrips === 'number' && (
                            <Text className="text-sm text-muted">
                              {typeof trip.driverRating === 'number' ? '· ' : ''}
                              {trip.driverCompletedTrips} chuyến đã lái
                            </Text>
                          )}
                        </View>
                        {!!vehicle && (
                          <View className="flex-row items-center gap-2">
                            {!!trip.vehicleType && (
                              <VehicleThumb type={trip.vehicleType} width={32} height={22} bare />
                            )}
                            <Text className="shrink text-sm text-muted">{vehicle}</Text>
                          </View>
                        )}
                      </View>
                    </View>
                    <View className="flex-row items-start gap-3">
                      <View className="flex-1 gap-0.5">
                        <Text className="text-base font-semibold text-ink">
                          Đón {formatVietnamTimeHm(trip.plannedPickupTime)}
                        </Text>
                        {!!trip.plannedDropoffTime && (
                          <Text className="text-sm text-muted">
                            Trả dự kiến {formatVietnamTimeHm(trip.plannedDropoffTime)}
                          </Text>
                        )}
                      </View>
                      <View className="max-w-[48%] shrink items-end gap-1">
                        {typeof trip.nearestPickupDistanceKm === 'number' && (
                          <Text className="rounded-lg bg-primary-soft px-2 py-1 text-right text-xs font-semibold text-primary">
                            Cách điểm đón{' '}
                            {trip.nearestPickupDistanceKm.toLocaleString('vi-VN', {
                              maximumFractionDigits: 1,
                            })}{' '}
                            km
                          </Text>
                        )}
                      </View>
                    </View>
                    {!!trip.routeStops?.length && (
                      <Text className="text-sm text-muted">
                        Điểm dừng trên tuyến: {trip.routeStops.join(' → ')}
                      </Text>
                    )}
                    {trip.estimatedTotalAmount != null && (
                      <EstimatedFare
                        payable={trip.estimatedTotalAmount}
                        details={trip.estimatedFareDetails}
                        seats={criteria.seatsNeeded}
                        compact
                        discountPercent={trip.repeatPassengerDiscountPercent}
                      />
                    )}
                    <View className="flex-row items-center gap-2 border-t border-border pt-2">
                      <Icon icon={Users} tone="subtle" size="sm" />
                      <Text className="flex-1 text-sm text-muted">
                        {trip.availableSeatsOnSegment} ghế trống trên đoạn đi
                      </Text>
                      {canOpen && <Icon icon={ChevronRight} tone="primary" size="sm" />}
                    </View>
                  </Pressable>
                );
              })}
              {pageCount > 1 && (
                <View className="flex-row flex-wrap items-center justify-between gap-2">
                  <Button
                    variant="outline"
                    disabled={page === 0 || busy}
                    onPress={() => setPagination({ id: resultSetId, page: page - 1 })}
                  >
                    Trang trước
                  </Button>
                  <Text className="text-sm text-muted" accessibilityLiveRegion="polite">
                    {page + 1}/{pageCount}
                  </Text>
                  <Button
                    variant="outline"
                    disabled={page + 1 >= pageCount || busy}
                    onPress={() => setPagination({ id: resultSetId, page: page + 1 })}
                  >
                    Trang sau
                  </Button>
                </View>
              )}
            </View>
          )}
          {bookingPrompt && (
            <View className="flex-row flex-wrap gap-2">
              <Pressable
                accessibilityRole="button"
                disabled={busy}
                onPress={() => {
                  void sendBookingAction('ACCEPT_BOOKING_READ', bookingPrompt.id);
                }}
                className="min-h-11 justify-center rounded-xl bg-primary px-4 disabled:opacity-50"
              >
                <Text className="font-semibold text-on-primary">Đồng ý</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={busy}
                onPress={() => {
                  void sendBookingAction('DISMISS_BOOKING_READ', bookingPrompt.id);
                }}
                className="min-h-11 justify-center rounded-xl border border-border px-4 disabled:opacity-50"
              >
                <Text className="text-ink">Không đồng ý</Text>
              </Pressable>
            </View>
          )}
          {bookingPage && (
            <View className="gap-3">
              {bookingPage.recurringItems?.map((item) => (
                <View
                  key={item.id}
                  className="gap-2 rounded-2xl border border-border bg-surface p-3"
                >
                  <Text className="font-semibold text-ink">
                    {item.pickupLabel} → {item.dropoffLabel}
                  </Text>
                  <View className="flex-row flex-wrap items-center gap-2">
                    {!!item.schedule && <Text className="text-sm text-muted">{item.schedule}</Text>}
                    <Text
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${item.approved ? 'bg-primary-soft text-primary' : 'bg-surface-muted text-muted'}`}
                    >
                      {item.statusLabel}
                    </Text>
                  </View>
                  <Text className="border-t border-border pt-2 text-sm text-muted">
                    {item.upcoming}
                  </Text>
                </View>
              ))}
              {visibleCards.map((trip) => {
                const driverStatus =
                  trip.status === 'COMPLETED'
                    ? 'Hoàn thành'
                    : trip.status === 'CANCELLED'
                      ? 'Đã hủy'
                      : trip.status === 'EXPIRED'
                        ? 'Hết hạn'
                        : bookingPage.scope === 'UPCOMING'
                          ? 'Đã đăng'
                          : undefined;
                const outcome = trip.bookingStatus ? (
                  <BookingStatusBadge status={trip.bookingStatus} compact />
                ) : driverStatus ? (
                  <Badge
                    label={driverStatus}
                    tone={trip.status === 'CANCELLED' ? 'danger' : 'neutral'}
                    variant="outline"
                  />
                ) : null;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityHint="Mở chi tiết chuyến đi"
                    key={trip.key}
                    onPress={trip.onOpen}
                    className="gap-2.5 rounded-2xl border border-border bg-surface p-3.5 active:bg-surface-muted"
                  >
                    {isHistory ? (
                      <TripHistoryHeading
                        isDriver={trip.role === 'Tài xế'}
                        recurring={trip.recurring}
                        outcome={outcome}
                      />
                    ) : (
                      <View className="flex-row flex-wrap items-center gap-2">
                        <Badge
                          label={trip.role.replace(/ /g, '\u00a0')}
                          icon={false}
                          tone="brand"
                        />
                        {trip.recurring && <RecurringBadge />}
                      </View>
                    )}
                    <View className="flex-row items-center gap-2">
                      <Text className="min-w-0 flex-1 font-semibold text-ink">
                        {trip.origin} → {trip.destination}
                      </Text>
                      <Icon icon={ChevronRight} tone="muted" size="sm" />
                    </View>
                    <Text className="text-sm text-muted">
                      {formatVietnamDisplayTimestamp(trip.at)} · {trip.seats} ghế
                    </Text>
                    {!isHistory && outcome}
                  </Pressable>
                );
              })}
              {(canRevealHistory || !!bookingPage.nextId) && (
                <Pressable
                  accessibilityRole="button"
                  disabled={busy}
                  onPress={() => {
                    if (canRevealHistory) {
                      setHistoryReveal({ source: bookingPage, count: historyCount + 3 });
                    } else {
                      void sendBookingAction('NEXT_BOOKINGS', bookingPage.nextId ?? undefined);
                    }
                  }}
                  className="min-h-11 items-center justify-center rounded-xl border border-primary-border px-3 py-2"
                >
                  <Text className="text-center font-semibold text-primary">Xem thêm</Text>
                </Pressable>
              )}
            </View>
          )}
          {conversation?.chooseTripRole && (
            <View className="flex-row flex-wrap gap-2">
              <Button disabled={busy} onPress={() => void send('Đăng chuyến')}>
                Đăng chuyến
              </Button>
              <Button disabled={busy} onPress={() => void send('Tìm chuyến')}>
                Tìm chuyến
              </Button>
            </View>
          )}
          {conversation?.destination === 'PUBLISH' && (
            <Button onPress={() => router.push('/publish')}>Mở Đăng chuyến</Button>
          )}
          {preview && preview.id === dismissedPreview && preview.id !== publishedPreview && (
            <Button
              variant="secondary"
              leftIcon={Route}
              className="self-start"
              disabled={busy}
              onPress={() => setDismissedPreview(undefined)}
            >
              Mở lại bản xem trước
            </Button>
          )}
          {conversation?.destination === 'DRIVER_PROFILE' && (
            <Button onPress={() => router.push('/driver-onboarding')}>Mở hồ sơ tài xế</Button>
          )}
          {busy && <AssistantProgress label={busyLabel} />}
          {(selectionError || error) && (
            <Text accessibilityRole="alert" className="text-danger">
              {selectionError || error}
            </Text>
          )}
          {available &&
            !busy &&
            !bookingPrompt &&
            !conversation?.awaitingSearchAnswer &&
            (!error || messages.length > 0) && (
              <View className="gap-2">
                {messages.length > 0 && (
                  <Text className="text-sm text-muted">Bạn muốn xem thêm gì?</Text>
                )}
                <View className={stackActions ? 'gap-2' : 'flex-row gap-2'}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      void sendBookingAction('VIEW_HISTORY');
                    }}
                    className={`min-h-11 min-w-0 flex-row items-center justify-center gap-2 rounded-xl border border-border px-2 py-2 active:opacity-70 ${stackActions ? '' : 'flex-1'}`}
                  >
                    <Icon icon={History} tone="primary" size="sm" />
                    <Text className="shrink text-center font-semibold text-primary">
                      Lịch sử chuyến đi
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      void sendBookingAction('VIEW_UPCOMING');
                    }}
                    className={`min-h-11 min-w-0 flex-row items-center justify-center gap-2 rounded-xl border border-border px-2 py-2 active:opacity-70 ${stackActions ? '' : 'flex-1'}`}
                  >
                    <Icon icon={CalendarDays} tone="primary" size="sm" />
                    <Text className="shrink text-center font-semibold text-primary">
                      Chuyến sắp tới
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}
          {(!available || (error && !messages.length)) && (
            <View className="flex-row gap-2">
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  useTripSearchStore.getState().reset();
                  router.push('/search');
                }}
                className="min-h-12 min-w-0 flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-primary-soft px-2 py-3 active:opacity-80"
              >
                <Icon icon={Search} tone="primary" size="sm" />
                <Text className="shrink text-center font-semibold text-primary">Tìm chuyến</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/trip-history')}
                className="min-h-12 min-w-0 flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-border px-2 py-3 active:bg-surface-muted"
              >
                <Icon icon={History} size="sm" />
                <Text className="shrink text-center font-semibold text-ink">Lịch sử</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
        {available && (
          <View className="border-t border-border">
            {dictation.error && (
              <Text accessibilityRole="alert" className="px-4 pt-2 text-sm text-danger">
                {dictation.error}
              </Text>
            )}
            {dictating && (
              <View className="flex-row flex-wrap items-center gap-2 px-4 pt-2">
                {dictation.status === 'listening' && (
                  <View accessible={false} className="h-6 flex-row items-center gap-0.5">
                    {[0.4, 0.7, 1, 0.7, 0.4].map((scale, index) => (
                      <View
                        key={index}
                        className="w-[3px] rounded-full bg-primary"
                        style={{ height: 4 + 18 * scale * dictation.level }}
                      />
                    ))}
                  </View>
                )}
                <Text accessibilityLiveRegion="polite" className="flex-1 text-sm text-ink">
                  {dictation.status === 'listening'
                    ? 'Đang nghe…'
                    : dictation.status === 'processing'
                      ? 'Đang chuyển thành chữ…'
                      : 'Đang xin quyền mic…'}
                </Text>
                {dictation.status === 'listening' && (
                  <Button variant="secondary" onPress={dictation.stop}>
                    Dừng
                  </Button>
                )}
                <Button variant="ghost" onPress={dictation.cancel}>
                  Hủy
                </Button>
              </View>
            )}
            <View className="flex-row items-end gap-2 px-4 py-3">
              <TextInput
                ref={composer}
                accessibilityLabel="Tin nhắn"
                className="max-h-32 min-h-11 flex-1 rounded-2xl bg-surface-muted px-4 py-3 text-base text-ink"
                placeholder="Nhập tin nhắn"
                multiline
                maxLength={2000}
                editable={!busy && !dictating}
                value={text}
                onChangeText={(value) => {
                  setSelectionError(undefined);
                  setText(value);
                }}
              />
              {dictation.showMic && !dictating && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Nhập bằng giọng nói tiếng Việt"
                  disabled={busy}
                  onPress={() =>
                    void dictation.start((value) => {
                      setText((draft) =>
                        [draft.trimEnd(), value].filter(Boolean).join(' ').slice(0, 2000),
                      );
                    })
                  }
                  className="h-11 w-11 items-center justify-center rounded-full bg-surface-muted disabled:opacity-40"
                >
                  <Icon icon={Mic} tone="primary" />
                </Pressable>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Gửi tin nhắn"
                disabled={busy || dictating || !text.trim()}
                onPress={submit}
                className="h-11 w-11 items-center justify-center rounded-full bg-primary disabled:opacity-40"
              >
                <Icon icon={ArrowUp} tone="on-primary" />
              </Pressable>
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
      {focused && preview && preview.id !== dismissedPreview && preview.id !== publishedPreview && (
        <AssistantPublicationPreview
          key={preview.id}
          preview={preview}
          onAddStop={(location) => addPublicationStop(preview.id, location)}
          busyAddingStop={busy}
          latestReply={selectionError || error || messages[messages.length - 1]?.text}
          onEdit={() => setDismissedPreview(preview.id)}
          onPublished={(id) => {
            setPublishedPreview(preview.id);
            router.push({ pathname: '/published-trip-detail', params: { id } });
          }}
        />
      )}
    </SafeAreaView>
  );
}
