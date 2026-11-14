// SRS #29 Trip History (3.2.30) — adapted from Grab "Activity" / "Activity History" on Mobbin:
// Ongoing + Recent sections, route title with price on the right, inline "Đánh giá →" /
// "Đặt lại →" links, category chips and a red "Đã hủy" label.
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { CarFront, History } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { EmptyState } from '../../kit/primitives';
import { formatVnd } from '../../mock/data';
import { useGo, type PrototypeScreenId } from '../../navigation';

const FILTERS = ['Hành khách', 'Tài xế', 'Đã hủy'] as const;
type Filter = (typeof FILTERS)[number];

const RECENT: Record<
  Filter,
  {
    id: string;
    title: string;
    date: string;
    price?: number;
    cancelled?: boolean;
    actions: { label: string; target: PrototypeScreenId }[];
  }[]
> = {
  'Hành khách': [
    {
      id: 'h1',
      title: 'Ngã tư Thủ Đức đến Chợ Bến Thành',
      date: '13/11/2026, 07:58',
      price: 29183,
      actions: [
        { label: 'Đánh giá', target: 'rate-driver' },
        { label: 'Đặt lại', target: 'search-results' },
      ],
    },
    {
      id: 'h2',
      title: 'Chợ Bến Thành đến Ngã tư Thủ Đức',
      date: '12/11/2026, 18:40',
      price: 31500,
      actions: [{ label: 'Đặt lại', target: 'search-results' }],
    },
  ],
  'Tài xế': [
    {
      id: 'h3',
      title: 'Vincom Thủ Đức đến Chợ Bến Thành · 3 khách',
      date: '12/11/2026, 07:05',
      price: 91800,
      actions: [
        { label: 'Đánh giá khách', target: 'rate-passengers' },
        { label: 'Đăng lại', target: 'create-trip' },
      ],
    },
  ],
  'Đã hủy': [
    {
      id: 'h4',
      title: 'Ngã tư Thủ Đức đến Quận 3',
      date: '10/11/2026, 07:30',
      cancelled: true,
      actions: [],
    },
  ],
};

export function TripHistoryScreen() {
  const go = useGo();
  const [filter, setFilter] = useState<Filter>('Hành khách');
  const items = RECENT[filter];

  return (
    <ProtoScreen title="Hoạt động" background="bg-surface">
      <Text className="text-base font-bold text-ink mb-2">Đang diễn ra</Text>
      <Pressable onPress={() => go('live-tracking')} className="flex-row py-2 mb-4">
        <View className="w-12 h-12 rounded-full bg-primary-soft items-center justify-center">
          <Icon icon={CarFront} size="lg" tone="primary" />
        </View>
        <View className="flex-1 ml-3">
          <Text className="text-sm font-semibold text-primary">Tài xế đang đến</Text>
          <Text className="text-[15px] font-bold text-ink">Ngã tư Thủ Đức → Bến Thành</Text>
          <Text className="text-xs text-muted">Hôm nay, 07:15 · 1 ghế</Text>
        </View>
        <View className="items-end">
          <Text className="text-sm font-bold text-ink">07:55</Text>
          <Text className="text-[11px] text-muted">Dự kiến đến</Text>
        </View>
      </Pressable>

      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-base font-bold text-ink">Gần đây</Text>
        <View className="flex-row items-center bg-primary-soft rounded-full px-3 min-h-[34px]">
          <Icon icon={History} size="xs" tone="primary" />
          <Text className="text-xs font-bold text-primary ml-1">Lịch sử</Text>
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
        {FILTERS.map((option) => (
          <Pressable
            key={option}
            onPress={() => setFilter(option)}
            accessibilityRole="tab"
            className={`px-4 min-h-[36px] justify-center rounded-full mr-2 ${
              filter === option ? 'bg-primary-strong' : 'bg-primary-soft'
            }`}
          >
            <Text
              className={`text-sm font-semibold ${filter === option ? 'text-on-primary' : 'text-primary-strong'}`}
            >
              {option}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {items.length === 0 ? (
        <EmptyState
          art="history"
          title="Chưa có lịch sử"
          body="Các chuyến đã hoàn thành, hủy, từ chối hoặc hết hạn sẽ hiển thị tại đây."
        />
      ) : (
        items.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => go(filter === 'Tài xế' ? 'trip-summary' : 'booking-detail')}
            className="flex-row py-3 border-b border-neutral-100"
          >
            <Icon
              icon={CarFront}
              size="lg"
              tone={item.cancelled ? 'subtle' : 'primary'}
              style={{ marginTop: 2 }}
            />
            <View className="flex-1 ml-3">
              {item.cancelled ? (
                <Text className="text-sm font-bold text-danger-strong">Đã hủy</Text>
              ) : null}
              <Text className="text-[15px] font-semibold text-ink">{item.title}</Text>
              <Text className="text-xs text-muted mt-0.5">{item.date}</Text>
              {item.actions.length ? (
                <View className="flex-row mt-2">
                  {item.actions.map((action) => (
                    <Pressable
                      key={action.label}
                      onPress={() => go(action.target)}
                      className="flex-row items-center mr-4 min-h-[32px]"
                    >
                      <Text className="text-sm font-semibold text-info-strong">{action.label}</Text>
                      <Icon
                        icon={ArrowRight}
                        size="xs"
                        tone="info-strong"
                        style={{ marginLeft: 4 }}
                      />
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>
            {item.price ? (
              <Text className="text-sm font-semibold text-ink ml-3">{formatVnd(item.price)}</Text>
            ) : null}
          </Pressable>
        ))
      )}
    </ProtoScreen>
  );
}
