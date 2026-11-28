import { gql } from '@apollo/client';
import { useRef, useState } from 'react';
import { Modal, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteMap } from '@/components/map/route-map';
import { Button } from '@/components/ui/button';
import { apolloClient } from '@/graphql/apollo-client';
import type { PublicationPreview } from '@/hooks/use-ai-assistant';
import { formatVietnamDisplayTimestamp } from '@/lib/trip-calendar';
import { decodePolyline } from '@/utils/decode-polyline';

const CONFIRM = gql`
  mutation ConfirmAssistantPublication($id: ID!) {
    confirmAssistantPublication(id: $id)
  }
`;
const luggageLabels: Record<PublicationPreview['luggage'], string> = {
  NO_LUGGAGE: 'Không mang hành lý',
  SMALL: 'Hành lý nhỏ',
  MEDIUM: 'Hành lý vừa',
  LARGE: 'Hành lý lớn',
};

export function AssistantPublicationPreview({
  preview,
  onEdit,
  onPublished,
}: {
  preview: PublicationPreview;
  onEdit: () => void;
  onPublished: (id: string) => void;
}) {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const confirm = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const { data } = await apolloClient.mutate<{ confirmAssistantPublication: string }>({
        mutation: CONFIRM,
        variables: { id: preview.id },
      });
      if (!data?.confirmAssistantPublication) throw new Error();
      onPublished(data.confirmAssistantPublication);
    } catch (cause) {
      setError(
        cause instanceof Error && cause.message
          ? cause.message
          : 'Chưa xác nhận được chuyến. Vui lòng thử lại.',
      );
    } finally {
      setBusy(false);
      lock.current = false;
    }
  };
  return (
    <Modal
      animationType="slide"
      onRequestClose={() => {
        if (!lock.current) onEdit();
      }}
    >
      <SafeAreaView className="flex-1 bg-surface">
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
          <Text className="text-xl font-bold text-foreground">Xem trước chuyến đi</Text>
          <RouteMap
            height={235}
            origin={{ ...preview.originPoint, label: preview.origin }}
            destination={{ ...preview.destinationPoint, label: preview.destination }}
            route={{ ...preview.route, polyline: decodePolyline(preview.route.polyline) }}
            originRoleLabel="Xuất phát"
            endpointPins
          />
          <Text className="font-semibold text-foreground">
            {preview.origin} → {preview.destination}
          </Text>
          <Text className="text-foreground">
            Khởi hành {formatVietnamDisplayTimestamp(preview.departureTime)}
          </Text>
          <Text className="text-foreground">
            Đến dự kiến {formatVietnamDisplayTimestamp(preview.estimatedArrivalTime)}
          </Text>
          <Text className="text-foreground">
            {preview.vehicle} · {preview.seats} ghế trống
          </Text>
          <Text className="text-foreground">{preview.costPerKm.toLocaleString('vi-VN')} đ/km</Text>
          <Text className="text-foreground">{luggageLabels[preview.luggage]}</Text>
          <Text className="text-foreground">
            {preview.instantBooking ? 'Duyệt đặt chỗ tự động' : 'Duyệt đặt chỗ thủ công'}
          </Text>
          {preview.notes && <Text className="text-foreground">{preview.notes}</Text>}
          {error && (
            <Text accessibilityRole="alert" className="text-danger">
              {error}
            </Text>
          )}
          <Button disabled={busy} onPress={() => void confirm()}>
            {busy ? 'Đang đăng chuyến…' : 'Xác nhận đăng chuyến'}
          </Button>
          <Button disabled={busy} onPress={onEdit}>
            Quay lại chỉnh sửa
          </Button>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
