// SRS #43 Navigation Map — turn-by-turn through all pickups/dropoffs; broadcasts live location.
import React from 'react';
import { Text, View } from 'react-native';
import { Radio as Broadcast, X } from 'lucide-react-native';
import { CornerUpRight } from '@/prototype/icon-styles/solid-icons';
import { IconButton } from '@/components/ui/icon-button';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { MapMock } from '../../kit/map-mock';
import { Card } from '../../kit/primitives';
import { RouteTimeline } from '../../kit/composites';
import { useGo } from '../../navigation';

export function NavigationScreen() {
  const go = useGo();
  return (
    <ProtoScreen bare scroll={false}>
      <View className="bg-primary-strong px-4 py-4 flex-row items-center">
        <Icon icon={CornerUpRight} size="xl" tone="accent" />
        <View className="flex-1 ml-3">
          <Text className="text-2xl font-bold text-on-primary">300 m</Text>
          <Text className="text-base text-on-primary/80">Rẽ phải vào Xa lộ Hà Nội</Text>
        </View>
        <IconButton
          icon={X}
          accessibilityLabel="Thoát dẫn đường"
          onPress={() => go('active-trip')}
          tone="on-primary"
        />
      </View>
      <View className="flex-1">
        <MapMock height={420} vehicle stops={1} />
        <View className="absolute left-4 top-4 flex-row items-center bg-surface rounded-full px-3 py-1.5">
          <Icon icon={Broadcast} size="xs" tone="primary" />
          <Text className="text-xs font-semibold text-primary ml-1">Đang chia sẻ vị trí</Text>
        </View>
      </View>
      <View className="px-4 pb-4">
        <Card>
          <Text className="text-sm font-bold text-ink mb-2">Đến 07:47 · còn 14,2 km</Text>
          <RouteTimeline
            points={[
              { label: 'Đón Võ Ngọc Anh · Cầu Sài Gòn', time: '07:22', kind: 'pickup' },
              { label: 'Dừng nghỉ Cầu Sài Gòn', time: '07:30', kind: 'rest' },
              { label: 'Trả khách · Chợ Bến Thành', time: '07:47', kind: 'dropoff' },
            ]}
          />
        </Card>
      </View>
    </ProtoScreen>
  );
}
