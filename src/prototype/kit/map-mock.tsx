/**
 * Static map stand-in for prototype screens. It never loads tiles or calls
 * Directions; real screens keep using the shared Goong map components.
 */
import React from 'react';
import { Text, View } from 'react-native';
import { Car, MapPin } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';
import { mapColors } from '@/theme/colors';

interface MapMockProps {
  height?: number;
  /** Show the vehicle icon partway along the route. */
  vehicle?: boolean;
  /** Show the passenger's own GPS dot. */
  userDot?: boolean;
  label?: string;
  stops?: number;
}

export function MapMock({ height = 220, vehicle, userDot, label, stops = 0 }: MapMockProps) {
  return (
    <View
      style={{ height }}
      className="bg-map-land overflow-hidden"
      accessibilityLabel="Bản đồ minh họa"
    >
      {/* Street grid */}
      {[0.2, 0.45, 0.7].map((top) => (
        <View
          key={`h${top}`}
          className="absolute left-0 right-0 h-3 bg-map-road/80"
          style={{ top: height * top }}
        />
      ))}
      {[0.15, 0.5, 0.82].map((left) => (
        <View
          key={`v${left}`}
          className="absolute top-0 bottom-0 w-3 bg-map-road/80"
          style={{ left: `${left * 100}%` }}
        />
      ))}
      {/* Route: grey planned route with green passenger segment */}
      <View
        className="absolute h-1.5 rounded-full bg-neutral-400"
        style={{ top: height * 0.45 + 4, left: '10%', width: '80%' }}
      />
      <View
        className="absolute h-1.5 rounded-full bg-primary"
        style={{ top: height * 0.45 + 4, left: '22%', width: '52%' }}
      />
      <View className="absolute" style={{ top: height * 0.45 - 22, left: '19%' }}>
        <Icon icon={MapPin} size="xl" tone="map-pickup" filled />
      </View>
      <View className="absolute" style={{ top: height * 0.45 - 22, left: '71%' }}>
        <Icon icon={MapPin} size="xl" tone="map-dropoff" filled />
      </View>
      {Array.from({ length: stops }).map((_, index) => (
        <View
          key={index}
          className="absolute w-5 h-5 rounded-full items-center justify-center"
          style={{
            top: height * 0.45 - 4,
            left: `${38 + index * 14}%`,
            backgroundColor: mapColors.rest,
          }}
        >
          <Text className="text-[10px] font-bold text-on-primary">{index + 1}</Text>
        </View>
      ))}
      {vehicle ? (
        <View
          className="absolute w-8 h-8 rounded-full bg-surface items-center justify-center border-2"
          style={{ top: height * 0.45 - 10, left: '40%', borderColor: mapColors.vehicleOutline }}
        >
          <Icon icon={Car} size="sm" tone="map-vehicle-outline" />
        </View>
      ) : null}
      {userDot ? (
        <View
          className="absolute w-4 h-4 rounded-full border-2 border-surface"
          style={{ top: height * 0.7 - 2, left: '24%', backgroundColor: mapColors.user }}
        />
      ) : null}
      {label ? (
        <View className="absolute top-3 left-3 bg-surface rounded-full px-3 py-1.5">
          <Text className="text-xs font-semibold text-ink">{label}</Text>
        </View>
      ) : null}
    </View>
  );
}
