import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useEarlyDropoff } from '@/hooks/use-early-dropoff';
import { formatRecordedVnd } from '@/lib/cost-estimate';
import { colors } from '@/theme/colors';
const PointMap = React.lazy(() =>
  import('@/components/map/goong-interactive-map').then((m) => ({
    default: m.GoongInteractiveMap,
  })),
);

export function EarlyDropoffDialog({
  bookingId,
  isDriver,
  position,
  onChanged,
}: {
  bookingId: string;
  isDriver: boolean;
  position?: { latitude: number; longitude: number } | null;
  onChanged: () => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  const {
    quote,
    reason,
    setReason,
    busy,
    error,
    loading,
    queryError,
    refresh,
    run,
    refreshQuote,
    clearError,
  } = useEarlyDropoff({
    bookingId,
    isDriver,
    position,
    onChanged,
    onAccepted: () => setOpen(false),
  });
  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setOpen(true);
          clearError();
          void refresh().catch(() => {});
        }}
        className="min-h-11 justify-center"
      >
        <Text className="text-primary font-semibold">
          {quote ? 'Yêu cầu xuống sớm' : 'Xuống sớm'}
        </Text>
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!busy) setOpen(false);
        }}
      >
        <View className="flex-1 justify-center bg-ink/40 px-5">
          <View
            className="bg-surface rounded-3xl border border-border"
            style={{ maxHeight: '90%' }}
          >
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20 }}>
              <Text className="text-xl font-bold text-ink">Xuống sớm</Text>
              <Text className="text-muted mt-3">Điểm xuống: vị trí xe khi gửi yêu cầu.</Text>
              {open && quote?.latitude != null && quote.longitude != null && (
                <React.Suspense fallback={<Text className="text-muted">Đang tải bản đồ…</Text>}>
                  <PointMap
                    height={160}
                    zoom={16}
                    interactive={false}
                    locationEnabled={false}
                    center={{ latitude: quote.latitude, longitude: quote.longitude }}
                    markers={[
                      {
                        id: 'early-exit',
                        latitude: quote.latitude,
                        longitude: quote.longitude,
                        color: colors.danger,
                        variant: 'pin',
                        title: 'Điểm xuống',
                      },
                    ]}
                  />
                </React.Suspense>
              )}
              {loading && !quote ? (
                <Text className="mt-3 text-muted">Đang kiểm tra…</Text>
              ) : quote ? (
                <>
                  <Text className="text-xl font-bold text-ink mt-3">
                    Cần trả: {formatRecordedVnd(Number(quote.totalAmount))}
                  </Text>
                  <Text className="text-muted mt-2">
                    Vẫn chịu phần chặng đã đặt còn lại. Tiền chốt không đổi khi có khách lên sau.
                  </Text>
                  {isDriver && !quote.passengerAccepted && (
                    <Text className="text-warning-text mt-2">Chờ khách đồng ý.</Text>
                  )}
                </>
              ) : (
                <TextInput
                  accessibilityLabel="Lý do xuống sớm"
                  placeholder="Lý do (không bắt buộc)"
                  value={reason}
                  onChangeText={setReason}
                  maxLength={200}
                  className="border border-border rounded-xl p-3 mt-3 text-ink bg-surface-muted"
                />
              )}
              {!!error && (
                <Text accessibilityRole="alert" className="text-danger mt-3">
                  {error}
                </Text>
              )}
              {queryError && (
                <Text className="text-danger mt-2">Chưa kiểm tra được yêu cầu. Thử lại.</Text>
              )}
              {quote && (
                <Pressable
                  accessibilityRole="button"
                  disabled={busy || !position}
                  onPress={() => void refreshQuote()}
                  className="min-h-11 justify-center"
                >
                  <Text className="text-primary font-semibold">Cập nhật yêu cầu</Text>
                </Pressable>
              )}
              <Pressable
                accessibilityRole="button"
                disabled={
                  busy ||
                  loading ||
                  !!queryError ||
                  (!!quote && isDriver && !quote.passengerAccepted)
                }
                onPress={() => void run()}
                className="min-h-11 items-center justify-center bg-primary rounded-xl p-3 mt-4 disabled:opacity-40"
              >
                <Text className="text-on-primary font-bold">
                  {busy ? 'Đang lưu…' : !quote ? 'Gửi yêu cầu' : isDriver ? 'Trả khách' : 'Đồng ý'}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={busy}
                onPress={() => setOpen(false)}
                className="min-h-11 items-center justify-center"
              >
                <Text className="text-ink">Để sau</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}
