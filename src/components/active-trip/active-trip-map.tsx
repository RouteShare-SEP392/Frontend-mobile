import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { GoongInteractiveMap } from '@/components/map/goong-interactive-map';
import type { MapPadding } from '@/lib/map-viewport';
import { decodePolyline } from '@/utils/decode-polyline';
import { activeTripCamera, buildActiveTripMarkers } from '@/lib/active-trip-markers';
import type { ActiveTripView, ActivePosition } from '@/types/active-trip';
import { LocateFixed } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { useActiveMapRoute } from '@/hooks/use-active-map-route';
import { useSmoothedPosition } from '@/hooks/use-smoothed-position';
import { colors } from '@/theme/colors';
export function ActiveTripMap({
  view,
  localPosition,
  now,
  padding,
}: {
  view: ActiveTripView;
  localPosition: ActivePosition | null;
  now: number;
  padding: MapPadding;
}) {
  const [follow, setFollow] = useState(true);
  const [recenter, setRecenter] = useState(0);
  const frame = useActiveMapRoute(view, localPosition, now);
  const points = useMemo(() => {
    try {
      return decodePolyline(frame.route);
    } catch {
      return [];
    }
  }, [frame.route]);
  const context = useMemo(() => {
    try {
      return decodePolyline(view.fullRoutePolyline ?? '');
    } catch {
      return [];
    }
  }, [view.fullRoutePolyline]);
  const camera = activeTripCamera(view, localPosition, now);
  const center = camera?.center ?? points[0] ?? context[0];
  const built = buildActiveTripMarkers(view, localPosition, now);
  const car = built.find((m) => m.variant === 'navigation' || m.variant === 'vehicle');
  // The car glides between GPS fixes instead of jumping to each new one.
  const glide = useSmoothedPosition(
    car ? { latitude: car.latitude, longitude: car.longitude, bearing: frame.heading } : null,
  );
  const markers = built.map((m) =>
    m === car && glide
      ? { ...m, latitude: glide.latitude, longitude: glide.longitude, bearing: glide.bearing }
      : m,
  );
  if (!center)
    return (
      <View className="flex-1 items-center justify-center bg-surface-muted">
        <Text className="text-ink">Chưa có vị trí hoặc lộ trình để hiển thị.</Text>
      </View>
    );
  return (
    <View style={{ flex: 1 }}>
      <GoongInteractiveMap
        center={center}
        markers={markers}
        polyline={points}
        contextPolyline={context}
        routeColor={colors.info}
        fitPadding={padding}
        // The screen draws its own "Theo xe" control; Android's built-in one would sit under it.
        showMapControls={false}
        locationEnabled={false}
        cameraMode="picker"
        cameraRequest={
          follow
            ? {
                ...camera,
                center,
                zoom: camera?.zoom ?? 16,
                bearing: camera?.bounds ? 0 : frame.heading,
                id: now + recenter,
              }
            : undefined
        }
        onFollowingUserChange={(following) => {
          if (!following) setFollow(false);
        }}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Theo xe"
        onPress={() => {
          setFollow(true);
          setRecenter((x) => x + 1);
        }}
        style={{
          position: 'absolute',
          right: 12,
          top: 16,
          backgroundColor: colors.white,
          width: 44,
          height: 44,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 12,
        }}
      >
        <Icon icon={LocateFixed} size="md" tone="primary" />
      </Pressable>
    </View>
  );
}
