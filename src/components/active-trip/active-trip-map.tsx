import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { GoongInteractiveMap } from '@/components/map/goong-interactive-map';
import type { GoongMapMarker } from '@/components/map/goong-map.types';
import type { MapPadding } from '@/lib/map-viewport';
import { decodePolyline } from '@/utils/decode-polyline';
import { currentVehiclePosition, groupMilestones } from '@/lib/active-trip-presentation';
import type { ActiveTripView, ActivePosition } from '@/types/active-trip';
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
  const vehicle = currentVehiclePosition(view.position, view.gpsMaxAgeSeconds, now);
  const own = currentVehiclePosition(localPosition, view.gpsMaxAgeSeconds, now);
  const points = useMemo(() => {
    try {
      return decodePolyline(view.routePolyline ?? '');
    } catch {
      return [];
    }
  }, [view.routePolyline]);
  const center = (view.role === 'DRIVER' ? own : vehicle) ?? own ?? points[0];
  const markers: GoongMapMarker[] = groupMilestones(view.milestones).map((g) => ({
    ...g.items[0],
    label: '',
    color:
      g.items[0].type === 'PICKUP'
        ? '#047857'
        : g.items[0].type === 'DROPOFF'
          ? '#dc2626'
          : '#d97706',
    title: g.items
      .map(
        (m) =>
          `${m.type === 'PICKUP' ? 'Đón' : m.type === 'DROPOFF' ? 'Trả' : 'Dừng'} ${m.passengerName ?? m.label}`,
      )
      .join(' · '),
  }));
  if (vehicle)
    markers.push({
      ...vehicle,
      id: 'vehicle',
      label: '',
      color: '#2563eb',
      title: 'Vị trí xe cập nhật gần nhất',
    });
  if (own) markers.push({ ...own, id: 'me', label: '', color: '#7c3aed', title: 'Vị trí của bạn' });
  if (!center)
    return (
      <View className="flex-1 items-center justify-center bg-gray-100">
        <Text>Chưa có vị trí hoặc lộ trình để hiển thị.</Text>
      </View>
    );
  return (
    <View style={{ flex: 1 }}>
      <GoongInteractiveMap
        center={center}
        markers={markers}
        polyline={points}
        fitPadding={padding}
        locationEnabled={false}
        cameraMode="picker"
        cameraRequest={
          follow
            ? {
                id: now + recenter,
                center,
                zoom: 16,
                bearing: (view.role === 'DRIVER' ? own?.bearing : vehicle?.bearing) ?? 0,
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
          right: 16,
          top: 100,
          backgroundColor: 'white',
          padding: 14,
          borderRadius: 16,
        }}
      >
        <Text style={{ color: '#065f46', fontWeight: '700' }}>Theo xe</Text>
      </Pressable>
    </View>
  );
}
