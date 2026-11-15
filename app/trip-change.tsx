import React from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { TripChangeConfirmation } from '@/components/trip-detail/trip-change-confirmation';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Screen } from '@/components/ui/screen';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { Card } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { useTripChange } from '@/hooks/use-trip-change';
export default function TripChangeScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const router = useRouter();
  const {
    trip,
    loading,
    error,
    refetch,
    flow,
    editWindow,
    departure,
    setDeparture,
    reason,
    setReason,
    message,
    cancellingState,
    submitDepartureChange,
    confirmCancelTrip,
  } = useTripChange(tripId);

  return (
    <Screen
      scroll
      keyboardAvoiding
      contentClassName="px-5 pt-4 pb-8"
      header={<ScreenHeader title="Quản lý chuyến đã đăng" />}
    >
      {loading && !trip ? <LoadingState variant="inline" message="Đang tải…" /> : null}
      {error ? (
        <ErrorState
          variant="inline"
          message="Không tải được chuyến."
          onRetry={() => void refetch()}
        />
      ) : null}

      {trip?.status === 'PUBLISHED' && editWindow.blocked ? (
        <View className="bg-warning-soft border border-warning/40 rounded-2xl p-4 gap-3 mb-4">
          <Text className="text-warning-text">{editWindow.message}</Text>
          <View className="flex-row gap-5">
            <Pressable onPress={() => router.back()}>
              <Text className="font-semibold text-primary">Giữ chuyến</Text>
            </Pressable>
            <Pressable onPress={editWindow.retry}>
              <Text className="text-primary">Kiểm tra lại</Text>
            </Pressable>
          </View>
          <Text className="text-muted text-xs">
            Nếu muốn hủy, nhập lý do và xác nhận ở phần Hủy chuyến bên dưới.
          </Text>
        </View>
      ) : null}

      {trip?.status === 'PUBLISHED' && !editWindow.blocked ? (
        <Card className="gap-3 mb-4">
          <Text className="font-bold text-ink">Đổi giờ xuất phát</Text>
          <Text className="text-muted">Nhập ngày giờ Việt Nam: YYYY-MM-DD HH:mm</Text>
          <TextInput
            accessibilityLabel="Giờ xuất phát mới"
            value={departure}
            onChangeText={setDeparture}
            editable={!flow.loading}
            className="border border-border rounded-xl p-3 text-ink bg-surface-muted"
          />
          <Button size="lg" fullWidth loading={flow.loading} onPress={submitDepartureChange}>
            Xem thay đổi
          </Button>
          <Pressable
            onPress={() =>
              router.push({ pathname: '/(tabs)/publish', params: { editTripId: tripId } })
            }
            className="p-3"
          >
            <Text className="text-primary font-semibold">Cập nhật tuyến đường →</Text>
          </Pressable>
          <Text className="text-muted text-xs">
            Xe, số ghế, đơn giá và chế độ duyệt giữ nguyên.
          </Text>
        </Card>
      ) : null}

      {trip && ['PUBLISHED', 'IN_PROGRESS'].includes(trip.status) ? (
        <Card className="gap-3">
          <Text className="font-bold text-danger">Hủy chuyến</Text>
          <Text className="text-muted">
            Chỉ hủy khi chưa từng đón khách. Các yêu cầu chờ và đặt chỗ đã xác nhận sẽ bị hủy; khách
            được thông báo.
          </Text>
          <TextInput
            accessibilityLabel="Lý do hủy chuyến"
            value={reason}
            onChangeText={setReason}
            editable={!cancellingState}
            maxLength={200}
            multiline
            placeholder="Lý do hủy chuyến"
            className="border border-border rounded-xl p-3 text-ink bg-surface-muted"
          />
          <Button
            variant="danger"
            size="lg"
            fullWidth
            loading={cancellingState}
            onPress={confirmCancelTrip}
          >
            {cancellingState ? 'Đang hủy…' : 'Xác nhận hủy chuyến'}
          </Button>
        </Card>
      ) : null}

      {message || flow.error ? (
        <Text className="text-danger mt-3">{message ?? flow.error}</Text>
      ) : null}

      {!editWindow.blocked ? <TripChangeConfirmation flow={flow} /> : null}
    </Screen>
  );
}
