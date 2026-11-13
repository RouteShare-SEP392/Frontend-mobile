// SRS #9 Search Results — Top N AI-ranked trips with empty state (3.2.13 AF-1).
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SearchX, SlidersHorizontal } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Chip, EmptyState } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { TripCard } from '../../kit/composites';
import { TRIPS } from '../../mock/data';
import { useGo } from '../../navigation';

const DAYS = [
  { label: 'Hôm nay', from: '25.000 đ' },
  { label: 'T2 16/11', from: '25.000 đ' },
  { label: 'T3 17/11', from: '30.000 đ' },
  { label: 'T4 18/11', from: '—' },
];

export function SearchResultsScreen() {
  const go = useGo();
  const [day, setDay] = useState(1);
  const [sort, setSort] = useState('Phù hợp nhất');
  const empty = DAYS[day].from === '—';

  return (
    <ProtoScreen
      title="Thủ Đức → Quận 1"
      subtitle="07:00 – 07:45 · 1 ghế"
      right={
        <Pressable className="w-11 h-11 items-center justify-center" accessibilityLabel="Bộ lọc">
          <Icon icon={SlidersHorizontal} size="md" />
        </Pressable>
      }
    >
      {/* Date strip with lowest price (Agoda / American Airlines pattern) */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4 px-4 mb-3">
        {DAYS.map((item, index) => (
          <Pressable
            key={item.label}
            onPress={() => setDay(index)}
            className={`px-4 py-2 rounded-2xl mr-2 border-2 min-w-[96px] items-center ${
              index === day ? 'border-primary bg-surface' : 'border-transparent bg-surface'
            }`}
          >
            <Text className={`text-sm ${index === day ? 'font-bold text-primary' : 'text-ink'}`}>
              {item.label}
            </Text>
            <Text className="text-[11px] text-muted">Từ {item.from}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View className="flex-row flex-wrap">
        {['Phù hợp nhất', 'Sớm nhất', 'Rẻ nhất', 'Ít đi bộ'].map((option) => (
          <Chip
            key={option}
            label={option}
            selected={sort === option}
            onPress={() => setSort(option)}
          />
        ))}
      </View>
      {empty ? (
        <>
          <EmptyState
            icon={SearchX}
            title="Không tìm thấy chuyến phù hợp"
            body="Thử đổi khung giờ hoặc chọn điểm đón gần trục đường chính hơn."
          />
          <Button variant="secondary" onPress={() => go('save-route')}>
            Lưu vào Lịch cố định
          </Button>
        </>
      ) : (
        <>
          <Text className="text-xs text-muted mb-2">
            {TRIPS.length} chuyến · xếp hạng bởi AI ghép tuyến
          </Text>
          {TRIPS.map((trip) => (
            <TripCard key={trip.id} trip={trip} onPress={() => go('trip-detail')} />
          ))}
        </>
      )}
    </ProtoScreen>
  );
}
