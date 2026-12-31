import { MeetingPointEditor } from '@/components/booking/meeting-point-editor';
import { useRecoveryChoices } from '@/hooks/use-result-stop-picker';
import type { BookingStopOption } from '@/types/booking-api';
import { MeetingStopPicker } from '@/components/booking/meeting-stop-picker';
import { useState } from 'react';
import { moneyLabel } from '@/lib/fare-breakdown';
import {
  PaymentMethodIcon,
  PAYMENT_METHOD_LABEL,
} from '@/components/fare-breakdown/payment-method-icon';
import { Modal, ScrollView, Text, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LoadingState } from '@/components/ui/states';
import { BookingJourneyMap } from '@/components/booking/booking-journey-map';
import { RequestRecurringEnrollment } from '@/components/recurring/request-recurring-enrollment';
import { BookingJourneyTimeline } from '@/components/booking/booking-journey-timeline';
import { useBookingReview } from '@/hooks/use-booking-review';
import { BookingDriverCard } from '@/components/booking/booking-driver-card';
import { EstimatedFare } from '@/components/fare-breakdown/estimated-fare';
import { luggageAllowedLabel } from '@/lib/luggage-label';
import { ChevronLeft, ChevronDown } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { BookingWalletPayment } from '@/components/payment/booking-wallet-payment';

export default function BookingReviewScreen() {
  const r = useBookingReview();
  const [paymentOpen, setPaymentOpen] = useState(false);
  const method = r.walletSelected ? 'WALLET' : 'CASH';
  const methodLabel = r.walletQuoteChanged ? 'Chọn lại phương thức' : PAYMENT_METHOD_LABEL[method];
  const reason = r.error?.message ?? '';
  const unavailable = reason.includes('Không còn đủ ghế')
    ? 'Chặng này không còn đủ ghế.'
    : reason.includes('Đã qua thời gian đón')
      ? 'Đã qua giờ đón.'
      : reason.includes('đang mở đặt chỗ')
        ? 'Chuyến này không còn nhận đặt chỗ.'
        : reason.includes('không còn khớp')
          ? 'Điểm hẹn đã thay đổi.'
          : null;
  const [showStops, setShowStops] = useState(false);
  const alternatives =
    r.preview?.stopOptions?.filter(
      (option) =>
        option.pickupStopId !== r.preview?.pickupStopId ||
        option.dropoffStopId !== r.preview?.dropoffStopId,
    ) ?? [];
  const approval = r.trip?.isInstantBooking;
  const blocked =
    r.submitting ||
    (!r.unknownOutcome &&
      (!!r.readiness?.expired ||
        !r.preview ||
        !r.trip ||
        !!r.tripError ||
        r.walletQuoteChanged ||
        r.walletShortfall > 0n));
  if (!r.validTrip)
    return (
      <SafeAreaView className="flex-1 bg-canvas items-center justify-center">
        <Text>Chuyến đi không hợp lệ.</Text>
      </SafeAreaView>
    );
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <View className="px-4 py-3 bg-surface border-b border-border flex-row items-center">
        <Pressable
          onPress={() => r.router.back()}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'transparent',
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <ChevronLeft size={24} color={colors.primary} />
        </Pressable>
        <Text className="text-lg font-bold text-ink ml-3">Chi tiết hành trình</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
        <View className="bg-surface rounded-2xl px-4 py-3 mb-4 border border-border flex-row items-center justify-between">
          <Text className="font-semibold text-ink">Bạn đang đặt: {r.seats} chỗ</Text>
          <Pressable
            onPress={r.changeSelection}
            accessibilityRole="button"
            className="min-h-11 justify-center pl-3"
          >
            <Text className="text-primary font-semibold text-xs">Đổi số chỗ / chuyến</Text>
          </Pressable>
        </View>
        {(r.loading || r.tripLoading) && <LoadingState message="Đang kiểm tra chặng và ghế..." />}
        {r.tripError && (
          <View className="p-4 bg-danger-soft rounded-2xl mb-4 border border-danger/40">
            <Text className="text-danger">Chưa tải được lịch trình tài xế.</Text>
            <Pressable onPress={() => void r.refetchTrip()} className="min-h-11 justify-center">
              <Text className="font-bold text-danger">Thử lại</Text>
            </Pressable>
          </View>
        )}
        {r.trip && (
          <BookingDriverCard
            name={r.trip.driver?.fullName || 'Chưa có thông tin tài xế'}
            vehicleLabel={[r.trip.vehicle?.make, r.trip.vehicle?.model].filter(Boolean).join(' ')}
            vehiclePlate={r.trip.vehicle?.plateNumber}
            luggageLabel={luggageAllowedLabel(r.trip.luggageAllowed)}
            avatarUrl={r.trip.driver?.avatarUrl}
            driverStats={r.trip.driver}
            vehiclePhotoUrl={r.trip.vehicle?.photoUrl}
            vehicleType={r.trip.vehicle?.vehicleType}
          />
        )}
        {r.changedFields ? (
          <Text
            accessibilityLiveRegion="polite"
            className="mb-3 rounded-xl bg-amber-50 p-3 text-amber-900"
          >
            Vui lòng kiểm tra lại {r.changedFields} đã thay đổi so với lúc tìm chuyến.
          </Text>
        ) : null}
        {r.preview && r.trip && (
          <>
            {r.trip.bookingPointPolicy === 'ENDPOINTS_ONLY_V1' && (
              <View className="rounded-2xl bg-primary-soft p-3 mb-3 gap-1">
                <Text className="font-semibold text-primary">Chỉ đi trọn tuyến</Text>
                <Text className="text-ink">
                  Lên xe tại điểm xuất phát và xuống xe tại điểm đến của tài xế.
                </Text>
              </View>
            )}
            {r.trip.bookingPointPolicy === 'ALONG_ROUTE_V1' && (
              <MeetingPointEditor review={r} trip={r.trip} preview={r.preview} />
            )}
            {alternatives.length > 0 && (
              <View className="mb-3">
                <Pressable
                  accessibilityRole="button"
                  disabled={r.submitting || r.unknownOutcome}
                  className="rounded-xl border border-border bg-surface min-h-12 px-4 justify-center"
                  onPress={() => setShowStops(true)}
                >
                  <Text className="font-semibold text-primary">Đổi điểm đón hoặc trả</Text>
                </Pressable>
                {showStops && (
                  <MeetingStopPicker
                    preview={r.preview}
                    onClose={() => setShowStops(false)}
                    onApply={(option) => {
                      setShowStops(false);
                      r.selectStopOption(option);
                    }}
                  />
                )}
              </View>
            )}
            <BookingJourneyMap trip={r.trip} preview={r.preview} />
            <BookingJourneyTimeline
              preview={r.preview}
              stops={r.trip.stops}
              vehicleType={r.trip.vehicle?.vehicleType}
            />
          </>
        )}
        {r.preview && (
          <View className="mt-3">
            <EstimatedFare
              payable={r.preview.estimatedTotalAmount}
              details={r.preview.estimatedFareDetails}
              discountPercent={r.preview.repeatPassengerDiscountPercent}
            />
          </View>
        )}
        {r.editedPoints && r.error && !r.unknownOutcome && (
          <Pressable
            accessibilityRole="button"
            className="min-h-12 justify-center"
            onPress={() => r.applyMapEdit()}
          >
            <Text className="text-primary font-semibold">Dùng lại gợi ý ban đầu</Text>
          </Pressable>
        )}
        {r.error && (
          <View className="p-4 bg-danger-soft rounded-2xl mb-4 border border-danger/40">
            <Text className="text-danger">{unavailable ?? 'Chưa tải được giá mới nhất'}</Text>
            <Pressable
              onPress={() => void r.refetch().catch(() => undefined)}
              className="min-h-11 justify-center"
            >
              <Text className="font-bold text-danger">Thử lại</Text>
            </Pressable>
            {r.recoveryInput && (
              <RecoverStops input={r.recoveryInput} onApply={r.selectStopOption} />
            )}
            {(unavailable || r.hasSearchPassage) && (
              <Pressable onPress={r.changeSelection} className="min-h-11 justify-center">
                <Text className="font-semibold text-primary">Tìm lại chuyến</Text>
              </Pressable>
            )}
          </View>
        )}
        {r.trip?.recurringTemplateId && r.preview && (
          <RequestRecurringEnrollment
            key={r.trip.id}
            templateId={r.trip.recurringTemplateId}
            preview={r.preview}
            onContinue={() => void r.refetch().catch(() => undefined)}
          />
        )}
      </ScrollView>
      <View className="gap-1 border-t border-border bg-surface px-4 pb-2 pt-2">
        {r.preview && (
          <>
            <View className="gap-2">
              <View className="gap-1">
                <Text className="text-xs text-muted">
                  Còn {r.preview.availableSeatsOnSegment} chỗ trên chặng
                </Text>
                {!r.unknownOutcome && r.readiness?.message && (
                  <Text className="font-semibold text-danger">{r.readiness.message}</Text>
                )}
                {approval === true && (
                  <Text className="text-xs font-semibold text-ink">
                    Tự động xác nhận nếu đủ điều kiện
                  </Text>
                )}
              </View>
            </View>
          </>
        )}
        {r.readiness?.expired && !r.unknownOutcome && (
          <Pressable className="min-h-11 justify-center" onPress={r.changeSelection}>
            <Text className="font-bold text-primary">Tìm chuyến khác</Text>
          </Pressable>
        )}
        {r.preview && !r.unknownOutcome && (
          <>
            <View className="flex-row flex-wrap items-center justify-between gap-x-3">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={'Phương thức thanh toán: ' + methodLabel}
                disabled={r.submitting}
                onPress={() => setPaymentOpen(true)}
                className="min-h-12 flex-row items-center gap-2 shrink"
              >
                <PaymentMethodIcon method={method} />
                <Text className="font-semibold text-ink shrink">{methodLabel}</Text>
                <ChevronDown color={colors.primary} size={18} />
              </Pressable>
              <Text className="text-xl font-bold text-primary">
                {moneyLabel(r.preview.estimatedTotalAmount)}
              </Text>
            </View>
            {r.walletQuoteChanged ? (
              <Text className="text-danger">
                Báo giá ví đã thay đổi. Vui lòng chọn lại phương thức.
              </Text>
            ) : (
              r.walletSelected &&
              r.walletQuote && (
                <Text className={r.walletShortfall > 0n ? 'text-danger' : 'text-muted'}>
                  {r.walletShortfall > 0n
                    ? 'Ví không đủ số dư. Chọn phương thức để mở ví.'
                    : 'Tạm giữ khi đặt chỗ: ' +
                      moneyLabel(r.walletQuote.maximumVnd).replace(/ đ$/, ' xu')}
                </Text>
              )
            )}
            {paymentOpen && (
              <Modal transparent animationType="slide" onRequestClose={() => setPaymentOpen(false)}>
                <View className="flex-1 justify-end bg-ink/40">
                  <Pressable
                    className="flex-1"
                    accessibilityRole="button"
                    accessibilityLabel="Đóng phương thức thanh toán"
                    onPress={() => setPaymentOpen(false)}
                  />
                  <SafeAreaView edges={['bottom']} className="max-h-[85%] bg-surface rounded-t-3xl">
                    <ScrollView contentContainerStyle={{ padding: 16 }}>
                      <BookingWalletPayment
                        quote={r.walletQuote}
                        selected={r.walletSelected}
                        changed={r.walletQuoteChanged}
                        shortfall={r.walletShortfall}
                        disabled={r.submitting}
                        onSelect={(selected) => {
                          r.selectWallet(selected);
                          if (!selected) setPaymentOpen(false);
                        }}
                        onOpenWallet={() => {
                          setPaymentOpen(false);
                          r.openWallet();
                        }}
                      />
                      <Pressable
                        accessibilityRole="button"
                        className="min-h-12 justify-center items-center"
                        onPress={() => setPaymentOpen(false)}
                      >
                        <Text className="font-bold text-primary">Xong</Text>
                      </Pressable>
                    </ScrollView>
                  </SafeAreaView>
                </View>
              </Modal>
            )}
          </>
        )}
        <Pressable
          disabled={blocked}
          onPress={() => void r.submit()}
          className={`min-h-12 rounded-2xl items-center justify-center ${!blocked ? 'bg-brand-700' : 'bg-neutral-300'}`}
          accessibilityRole="button"
          accessibilityLabel={
            r.unknownOutcome ? 'Kiểm tra lại' : approval ? 'Đặt chỗ' : 'Gửi yêu cầu đặt chỗ'
          }
        >
          <Text className="text-on-primary font-bold text-center">
            {r.submitting
              ? 'Đang gửi yêu cầu...'
              : r.unknownOutcome
                ? 'Kiểm tra lại'
                : approval
                  ? 'Đặt chỗ'
                  : 'Gửi yêu cầu đặt chỗ'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function RecoverStops({
  input,
  onApply,
}: {
  input: object;
  onApply: (option: BookingStopOption) => void;
}) {
  const [open, setOpen] = useState(false);
  const recovery = useRecoveryChoices(input);
  const choices = recovery.data?.bookingStopChoices;
  if (recovery.loading) return <Text className="text-muted">Đang tìm điểm hẹn khác…</Text>;
  if (recovery.error)
    return (
      <Pressable
        className="min-h-11 justify-center"
        accessibilityRole="button"
        onPress={() => void recovery.refetch().catch(() => undefined)}
      >
        <Text className="text-primary">Thử tải lại điểm hẹn</Text>
      </Pressable>
    );
  if (!choices?.stopOptions?.length)
    return <Text className="text-muted">Không còn điểm hẹn phù hợp.</Text>;
  return (
    <>
      <Pressable
        accessibilityRole="button"
        className="min-h-11 justify-center"
        onPress={() => setOpen(true)}
      >
        <Text className="font-semibold text-primary">Chọn điểm hẹn khác</Text>
      </Pressable>
      {open && (
        <MeetingStopPicker
          preview={choices}
          onApply={(option) => {
            setOpen(false);
            onApply(option);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
