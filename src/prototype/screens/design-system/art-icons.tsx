// Gallery of the 2.5D ArtIcon set (dev-only), shown on service-style tiles.
import React from 'react';
import { Text, View } from 'react-native';
import {
  ArtIcon,
  ART_ICON_NAMES,
  ART_ICON_SIZES,
  type ArtIconSize,
} from '@/components/ui/art-icon';
import { ProtoScreen } from '../../kit/layout';
import { Card, SectionTitle } from '../../kit/primitives';

const LABELS: Record<(typeof ART_ICON_NAMES)[number], string> = {
  car: 'Đi chung',
  publish: 'Đăng chuyến',
  bike: 'Xe máy',
  calendar: 'Lịch cố định',
  repeat: 'Định kỳ',
  wallet: 'Ví',
  history: 'Lịch sử',
  shield: 'An toàn',
  bell: 'Thông báo',
  pin: 'Điểm đón',
  chat: 'Tin nhắn',
  star: 'Đánh giá',
};

export function ArtIconsScreen() {
  return (
    <ProtoScreen title="Icon 2.5D" subtitle={`${ART_ICON_NAMES.length} icon · <ArtIcon />`}>
      <SectionTitle title="Trên ô dịch vụ (lg · 56)" />
      <Card className="flex-row flex-wrap px-1 py-2">
        {ART_ICON_NAMES.map((name) => (
          <View key={name} className="w-1/4 items-center py-2">
            <View className="w-[68px] h-[68px] rounded-2xl bg-primary-soft items-center justify-center">
              <ArtIcon name={name} size="lg" />
            </View>
            <Text className="text-xs text-ink mt-1.5" numberOfLines={1}>
              {LABELS[name]}
            </Text>
            <Text className="text-[10px] text-muted">{name}</Text>
          </View>
        ))}
      </Card>

      <SectionTitle title="Kích thước" />
      <Card className="flex-row items-end justify-between">
        {(Object.keys(ART_ICON_SIZES) as ArtIconSize[]).map((size) => (
          <View key={size} className="items-center">
            <ArtIcon name="car" size={size} />
            <Text className="text-[10px] text-muted mt-1">
              {size} · {ART_ICON_SIZES[size]}
            </Text>
          </View>
        ))}
      </Card>

      <SectionTitle title="Xem lớn (xl · 72)" />
      <Card className="flex-row flex-wrap px-1 py-2">
        {ART_ICON_NAMES.map((name) => (
          <View key={name} className="w-1/3 items-center py-3">
            <ArtIcon name={name} size="xl" />
          </View>
        ))}
      </Card>

      <SectionTitle title="Màn trống / minh họa (2xl · 96)" />
      <Card className="flex-row justify-around py-6">
        <ArtIcon name="history" size="2xl" />
        <ArtIcon name="wallet" size="2xl" />
        <ArtIcon name="shield" size="2xl" />
      </Card>
    </ProtoScreen>
  );
}
