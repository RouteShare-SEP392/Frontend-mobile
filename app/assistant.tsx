import React, { useCallback, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  ChevronRight,
  CalendarDays,
  Clock3,
  History,
  MapPin,
  Pencil,
  Search,
  Users,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AssistantMark } from '@/components/assistant/assistant-mark';
import { VehicleThumb, vehicleTypeLabel } from '@/components/common/vehicle-summary';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { useAuth } from '@/context/auth.context';
import { useAiAssistant } from '@/hooks/use-ai-assistant';
import { formatEstimatedVnd } from '@/lib/cost-estimate';
import { formatVietnamDisplayTimestamp, formatVietnamTimeHm } from '@/lib/trip-calendar';
import { BookingStatusBadge } from '@/components/trips/booking-status-badge';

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
  const [focused, setFocused] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );
  const scroll = useRef<ScrollView>(null);
  const followLatest = useRef(true);
  const composer = useRef<TextInput>(null);
  const [text, setText] = useState('');
  const [selectionError, setSelectionError] = useState<string>();
  const { available, conversation, busy, error, send, selectPlace, sendBookingAction, startNew } =
    useAiAssistant(owner);
  const messages = conversation?.messages ?? [];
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
  const viewingBookings = Boolean(bookingPrompt || bookingPage);
  const openBookingPreview = (tripId: string) => {
    const { pickup, destination, seatsNeeded } = criteria ?? {};
    if (!pickup || !destination || !seatsNeeded) return false;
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
      },
    });
    return true;
  };
  const submit = async () => {
    if (busy) return;
    setSelectionError(undefined);
    const command = text.trim();
    if (/^đặt\s+chuyến(?=\s|[.!?]|$)/iu.test(command)) {
      const selection = /^đặt\s+chuyến\s+(?:thứ\s+)?([1-9]\d*)[.!?]?$/iu.exec(command);
      const trip = selection && !viewingBookings ? results?.[Number(selection[1]) - 1] : undefined;
      if (trip && openBookingPreview(trip.tripId)) setText('');
      else if (!viewingBookings && results?.length) {
        setSelectionError(`Chọn số từ 1 đến ${results.length}, ví dụ “Đặt chuyến thứ 1”.`);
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
            disabled={busy}
            className="min-h-11 justify-center px-2"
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
              <AssistantMark size={64} motion={focused ? 'entrance' : 'none'} />
              <Text accessibilityRole="header" className="text-2xl font-bold text-ink">
                Bạn muốn đi đâu?
              </Text>
              <Text className="text-base text-muted">
                {available
                  ? 'Bạn có thể nhập “Tìm hai ghế đi Biên Hòa” để bắt đầu.'
                  : 'Chat chưa khả dụng. Bạn có thể tìm chuyến hoặc xem lịch sử ngay trong RouteShare.'}
              </Text>
            </View>
          )}
          {messages.map((message) => (
            <View
              key={message.id}
              className={
                message.role === 'user'
                  ? 'max-w-[90%] self-end rounded-2xl bg-primary-soft px-4 py-3'
                  : 'max-w-[92%] self-start rounded-2xl bg-surface-muted px-4 py-3'
              }
            >
              <Text className="text-base text-ink">{message.text}</Text>
            </View>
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
                const amount = trip.estimatedTotalAmount?.trim()
                  ? Number(trip.estimatedTotalAmount)
                  : NaN;
                return (
                  <View
                    key={trip.tripId}
                    className="gap-2 rounded-2xl border border-border bg-surface p-3"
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
                      {Number.isFinite(amount) && amount >= 0 && (
                        <View className="max-w-[45%] shrink items-end">
                          <Text className="text-right font-semibold text-primary">
                            {formatEstimatedVnd(amount)}
                          </Text>
                          <Text className="text-right text-xs text-muted">Tổng ước tính</Text>
                        </View>
                      )}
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
                    <View className="flex-row items-center gap-2 border-t border-border pt-2">
                      <Icon icon={Users} tone="subtle" size="sm" />
                      <Text className="flex-1 text-sm text-muted">
                        {trip.availableSeatsOnSegment} ghế trống trên đoạn đi
                      </Text>
                      {!!criteria.pickup && !!criteria.destination && !!criteria.seatsNeeded && (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Xem chi tiết chuyến"
                          disabled={busy}
                          className="min-h-11 min-w-11 items-center justify-center rounded-full active:bg-surface-muted"
                          onPress={() => {
                            openBookingPreview(trip.tripId);
                          }}
                        >
                          <Icon icon={ChevronRight} tone="primary" size="sm" />
                        </Pressable>
                      )}
                    </View>
                  </View>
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
              {bookingPage.items.map((booking) => (
                <Pressable
                  accessibilityRole="button"
                  key={booking.bookingId}
                  onPress={() =>
                    router.push({ pathname: '/booking/[id]', params: { id: booking.bookingId } })
                  }
                  className="gap-2 rounded-2xl border border-border bg-surface p-4 active:bg-surface-muted"
                >
                  <Text className="font-semibold text-ink">
                    {booking.pickupLabel} → {booking.dropoffLabel}
                  </Text>
                  <Text className="text-muted">
                    {formatVietnamDisplayTimestamp(booking.plannedPickupTime)} ·{' '}
                    {booking.seatsBooked} ghế
                  </Text>
                  <View className="flex-row flex-wrap items-center gap-2">
                    <BookingStatusBadge status={booking.status} compact />
                    {booking.isRecurringTrip && (
                      <Text className="text-primary">Chuyến định kỳ</Text>
                    )}
                  </View>
                </Pressable>
              ))}
              {!!bookingPage.nextId && (
                <Pressable
                  accessibilityRole="button"
                  disabled={busy}
                  onPress={() => {
                    void sendBookingAction('NEXT_BOOKINGS', bookingPage.nextId ?? undefined);
                  }}
                  className="min-h-11 justify-center self-start px-2"
                >
                  <Text className="font-semibold text-primary">Xem thêm</Text>
                </Pressable>
              )}
            </View>
          )}
          {busy && (
            <View className="flex-row items-center gap-2" accessibilityLiveRegion="polite">
              <AssistantMark size={28} motion={focused ? 'working' : 'none'} />
              <Text className="text-muted">Đang xử lý…</Text>
            </View>
          )}
          {(selectionError || error) && (
            <Text accessibilityRole="alert" className="text-danger">
              {selectionError || error}
            </Text>
          )}
          {available && !messages.length && !busy && !error && (
            <View className="flex-row gap-2">
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  void send('Tìm chuyến');
                }}
                className="min-h-11 flex-1 flex-row items-center justify-center gap-2 rounded-xl border border-border px-2 py-2 active:opacity-70"
              >
                <Icon icon={Search} tone="primary" size="sm" />
                <Text className="shrink font-semibold text-primary">Tìm chuyến</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  void sendBookingAction('VIEW_UPCOMING');
                }}
                className="min-h-11 flex-1 flex-row items-center justify-center gap-2 rounded-xl border border-border px-2 py-2 active:opacity-70"
              >
                <Icon icon={CalendarDays} tone="primary" size="sm" />
                <Text className="shrink font-semibold text-primary">Chuyến sắp tới</Text>
              </Pressable>
            </View>
          )}
          {(!available || (error && !messages.length)) && (
            <View className="gap-3">
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/search')}
                className="min-h-12 flex-row items-center gap-3 rounded-2xl bg-primary-soft px-4 py-3 active:opacity-80"
              >
                <Icon icon={Search} tone="primary" />
                <Text className="flex-1 font-semibold text-primary">
                  Mở tìm chuyến trong RouteShare
                </Text>
                <Icon icon={ArrowUpRight} tone="primary" size="sm" />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/trip-history')}
                className="min-h-12 flex-row items-center gap-3 rounded-2xl border border-border px-4 py-3 active:bg-surface-muted"
              >
                <Icon icon={History} />
                <Text className="flex-1 font-semibold text-ink">Mở lịch sử trong RouteShare</Text>
                <Icon icon={ArrowUpRight} tone="subtle" size="sm" />
              </Pressable>
            </View>
          )}
        </ScrollView>
        {available && (
          <View className="flex-row items-end gap-2 border-t border-border px-4 py-3">
            <TextInput
              ref={composer}
              accessibilityLabel="Tin nhắn"
              className="max-h-32 min-h-11 flex-1 rounded-2xl bg-surface-muted px-4 py-3 text-base text-ink"
              placeholder="Nhập tin nhắn"
              multiline
              maxLength={2000}
              editable={!busy}
              value={text}
              onChangeText={(value) => {
                setSelectionError(undefined);
                setText(value);
              }}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Gửi tin nhắn"
              disabled={busy || !text.trim()}
              onPress={submit}
              className="h-11 w-11 items-center justify-center rounded-full bg-primary disabled:opacity-40"
            >
              <Icon icon={ArrowUp} tone="on-primary" />
            </Pressable>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
