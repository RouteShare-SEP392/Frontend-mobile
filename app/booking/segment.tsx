import { useState } from 'react';
import { Text } from 'react-native';
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import type { MapLocation } from '@/constants/map-locations';
import { useRouteLocationPicker } from '@/hooks/use-route-location-picker';
import { useForegroundLocation } from '@/hooks/use-foreground-location.android';
import { MapPickerModal } from '@/components/map/map-picker-modal';
import { PlaceSearchPanel } from '@/components/search/place-search-panel';
import { SearchLocationFields } from '@/components/search/search-location-fields';
import { SeatsStepper } from '@/components/search/seats-stepper';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';

export default function BookingSegmentScreen() {
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const router = useRouter();
  const focused = useIsFocused();
  const [origin, setOrigin] = useState<MapLocation | null>(null);
  const [destination, setDestination] = useState<MapLocation | null>(null);
  const [seats, setSeats] = useState(1);
  const picker = useRouteLocationPicker({
    onChangeOrigin: setOrigin,
    onChangeDestination: setDestination,
    originLabel: origin?.label,
    destinationLabel: destination?.label,
  });
  useForegroundLocation({ enabled: focused && picker.isMapOpen });

  function review() {
    if (!tripId || !origin || !destination || picker.isEditing) return;
    router.push({
      pathname: '/booking/review',
      params: {
        tripId,
        source: 'segment',
        pickupLabel: origin.label,
        pickupLat: String(origin.latitude),
        pickupLng: String(origin.longitude),
        dropoffLabel: destination.label,
        dropoffLat: String(destination.latitude),
        dropoffLng: String(destination.longitude),
        seats: String(seats),
      },
    });
  }

  return (
    <Screen
      header={
        <ScreenHeader
          title="Chọn chặng đi"
          onBack={picker.isEditing ? picker.stopEditing : () => router.back()}
        />
      }
      contentClassName="p-4 gap-3"
      keyboardAvoiding
    >
      <SearchLocationFields
        origin={origin}
        destination={destination}
        editingTarget={picker.editingTarget}
        query={picker.query}
        onChangeQuery={picker.setQuery}
        onPressOrigin={picker.editOrigin}
        onPressDestination={picker.editDestination}
        onSwap={() => {
          setOrigin(destination);
          setDestination(origin);
        }}
      />
      {picker.isEditing ? (
        <PlaceSearchPanel
          rows={picker.rows}
          query={picker.query}
          loading={picker.loading}
          isTyping={picker.isTyping}
          isPartialQuery={picker.isPartialQuery}
          errorMessage={picker.errorMessage}
          onSelect={picker.selectLocation}
          onOpenMap={picker.openMap}
        />
      ) : (
        <>
          <Text className="text-muted">
            Chọn điểm đón và điểm trả để kiểm tra chặng trên chuyến này.
          </Text>
          <SeatsStepper
            seats={seats}
            max={4}
            onDecrement={() => setSeats((value) => Math.max(1, value - 1))}
            onIncrement={() => setSeats((value) => Math.min(4, value + 1))}
          />
          <Button disabled={!tripId || !origin || !destination} onPress={review}>
            Xem giá và điểm đón/trả
          </Button>
        </>
      )}
      {picker.isMapOpen && (
        <MapPickerModal
          visible
          title={picker.editingTitle}
          initialLocation={(picker.editingTarget === 'origin' ? origin : destination) ?? undefined}
          onClose={picker.closeMap}
          onConfirm={picker.confirmMapLocation}
        />
      )}
    </Screen>
  );
}
