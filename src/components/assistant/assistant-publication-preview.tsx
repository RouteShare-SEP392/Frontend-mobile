import { gql } from '@apollo/client';
import { useMemo, useRef, useState } from 'react';
import { Modal, Text, View } from 'react-native';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteMap } from '@/components/map/route-map';
import { MapSheetLayout } from '@/components/map/map-sheet-layout';
import { PublishItineraryCard } from '@/components/publish/publish-itinerary-summary';
import { Button } from '@/components/ui/button';
import { apolloClient } from '@/graphql/apollo-client';
import type { PublicationPreview } from '@/hooks/use-ai-assistant';
import { decodePolyline } from '@/utils/decode-polyline';

const CONFIRM = gql`
  mutation ConfirmAssistantPublication($id: ID!) {
    confirmAssistantPublication(id: $id)
  }
`;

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
  const route = useMemo(
    () => ({
      ...preview.route,
      polyline: decodePolyline(preview.route.polyline),
    }),
    [preview.route],
  );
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
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaView className="flex-1 bg-surface">
          <View className="border-b border-border px-4 py-3">
            <Text accessibilityRole="header" className="text-xl font-bold text-foreground">
              Xem trước chuyến đi
            </Text>
          </View>
          <MapSheetLayout
            renderMap={(frame) => (
              <RouteMap
                itineraryMarkers
                height={frame.height}
                controlsTopInset={8}
                origin={{ ...preview.originPoint, label: preview.origin }}
                destination={{ ...preview.destinationPoint, label: preview.destination }}
                route={route}
                fitPadding={frame.padding}
                allowFullscreen={false}
                mapVariant="preview"
              />
            )}
          >
            <BottomSheetScrollView
              contentContainerStyle={{ padding: 16, paddingBottom: 24, gap: 12 }}
            >
              <PublishItineraryCard
                points={[{ label: preview.origin }, { label: preview.destination }]}
                stops={[
                  { arrivalIso: preview.departureTime, departureIso: preview.departureTime },
                  {
                    arrivalIso: preview.estimatedArrivalTime,
                    departureIso: preview.estimatedArrivalTime,
                  },
                ]}
                vehicle={preview.vehicle}
                seats={preview.seats}
                luggage={preview.luggage}
                distanceKm={preview.route.distanceMeters / 1000}
              />
              <View className="gap-2 rounded-2xl border border-border bg-surface p-4">
                <Text className="font-semibold text-foreground">
                  {preview.costPerKm.toLocaleString('vi-VN')} đ/km
                </Text>
                <Text className="text-foreground">
                  {preview.instantBooking ? 'Duyệt đặt chỗ tự động' : 'Duyệt đặt chỗ thủ công'}
                </Text>
                {preview.notes && <Text className="text-foreground">{preview.notes}</Text>}
              </View>
              {error && (
                <Text accessibilityRole="alert" className="text-danger">
                  {error}
                </Text>
              )}
              <Button loading={busy} onPress={() => void confirm()}>
                {busy ? 'Đang xác nhận và lưu chuyến…' : 'Xác nhận đăng chuyến'}
              </Button>
              <Button variant="outline" disabled={busy} onPress={onEdit}>
                Quay lại chỉnh sửa
              </Button>
            </BottomSheetScrollView>
          </MapSheetLayout>
        </SafeAreaView>
      </GestureHandlerRootView>
    </Modal>
  );
}
