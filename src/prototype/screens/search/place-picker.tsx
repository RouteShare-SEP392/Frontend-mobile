// SRS #8 Pick-up / Drop-off Picker — list-first layout adapted from Grab "Where to?" on Mobbin:
// Now/Later toggle, stacked origin/destination fields, Recent/Suggested/Saved tabs,
// floating "Chọn trên bản đồ" pill.
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Clock,
  EllipsisVertical,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Star,
  Users,
  Zap,
} from 'lucide-react-native';
import { colors, mapColors } from '@/theme/colors';
import { MockBanner } from '../../kit/layout';
import { useGo } from '../../navigation';

const PLACES = {
  'Gần đây': [
    {
      name: 'ĐH FPT TP.HCM',
      km: '1,2 km',
      address: 'Lô E2a-7, Đường D1, Khu Công nghệ cao, TP. Thủ Đức',
    },
    { name: 'Chợ Bến Thành', km: '14,8 km', address: 'Lê Lợi, Phường Bến Thành, Quận 1' },
    { name: 'Landmark 81', km: '9,6 km', address: '720A Điện Biên Phủ, Bình Thạnh' },
  ],
  'Gợi ý': [
    {
      name: 'Nhà thờ Đức Bà',
      km: '15,1 km',
      address: '01 Công xã Paris, Bến Nghé, Quận 1',
      hint: 'Nhiều chuyến đi qua',
    },
    {
      name: 'Ga Metro Bến Thành',
      km: '14,6 km',
      address: 'Phạm Ngũ Lão, Quận 1',
      hint: 'Nhiều chuyến đi qua',
    },
  ],
  'Đã lưu': [
    { name: 'Nhà', km: '0,1 km', address: 'Ngã tư Thủ Đức, TP. Thủ Đức' },
    { name: 'Trường', km: '1,2 km', address: 'ĐH FPT TP.HCM' },
  ],
};
type Tab = keyof typeof PLACES;

export function PlacePickerScreen() {
  const go = useGo();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [when, setWhen] = useState<'now' | 'later'>('now');
  const [tab, setTab] = useState<Tab>('Gần đây');

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      <MockBanner />
      <View className="flex-row items-center px-2 pt-2">
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : go('home'))}
          accessibilityLabel="Quay lại"
          className="w-11 h-11 items-center justify-center"
        >
          <ArrowLeft size={22} color={colors.text} />
        </Pressable>
        {/* Now / Later pill toggle */}
        <View className="flex-row bg-gray-100 rounded-full p-1 mx-auto">
          {(
            [
              { key: 'now', label: 'Hôm nay', Icon: Zap },
              { key: 'later', label: 'Hẹn giờ', Icon: Clock },
            ] as const
          ).map(({ key, label, Icon }) => (
            <Pressable
              key={key}
              onPress={() => setWhen(key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: when === key }}
              className={`flex-row items-center px-4 min-h-[36px] rounded-full ${
                when === key ? 'bg-white' : ''
              }`}
            >
              <Icon size={14} color={when === key ? colors.text : colors.textMuted} />
              <Text
                className={`text-sm ml-1 ${when === key ? 'font-bold text-ink' : 'text-muted'}`}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
        <View className="w-11" />
      </View>

      {/* Stacked origin / destination fields with a dotted connector */}
      <View className="flex-row px-4 mt-3">
        <View className="items-center pt-4 mr-3">
          <View
            className="w-3.5 h-3.5 rounded-full border-[3px] border-white"
            style={{ backgroundColor: mapColors.pickup }}
          />
          <View className="w-0.5 h-9 my-1 border-l-2 border-dotted border-gray-300" />
          <MapPin size={16} color={mapColors.dropoff} fill={mapColors.dropoff} />
        </View>
        <View className="flex-1">
          <View className="flex-row items-center bg-gray-100 rounded-xl px-3 min-h-[46px]">
            <Text className="flex-1 text-[15px] text-ink">Vị trí hiện tại</Text>
            <LocateFixed size={18} color={colors.textMuted} />
          </View>
          <View className="flex-row items-center rounded-xl px-3 min-h-[46px] mt-2 border-2 border-brand-700">
            <TextInput
              placeholder="Điểm đến?"
              placeholderTextColor={colors.textSubtle}
              className="flex-1 text-[15px] text-ink"
              accessibilityLabel="Điểm đến"
            />
          </View>
        </View>
      </View>

      <View className="flex-row px-4 mt-3">
        <View className="flex-row items-center bg-brand-50 rounded-full px-3 min-h-[34px] mr-2">
          <Clock size={14} color={colors.primary} />
          <Text className="text-xs font-semibold text-brand-700 ml-1">
            {when === 'now' ? '07:00 – 07:45' : 'T2 16/11 · 07:00'}
          </Text>
        </View>
        <View className="flex-row items-center bg-brand-50 rounded-full px-3 min-h-[34px]">
          <Users size={14} color={colors.primary} />
          <Text className="text-xs font-semibold text-brand-700 ml-1">1 ghế</Text>
        </View>
      </View>

      {/* Recent / Suggested / Saved tabs */}
      <View className="flex-row px-4 mt-4">
        {(Object.keys(PLACES) as Tab[]).map((key) => (
          <Pressable
            key={key}
            onPress={() => setTab(key)}
            accessibilityRole="tab"
            className={`px-4 min-h-[36px] justify-center rounded-full mr-2 ${
              tab === key ? 'bg-brand-50' : ''
            }`}
          >
            <Text className={`text-sm ${tab === key ? 'font-bold text-brand-700' : 'text-muted'}`}>
              {key}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView className="flex-1 mt-1" contentContainerStyle={{ paddingBottom: 96 }}>
        {PLACES[tab].map((place) => (
          <Pressable
            key={place.name}
            onPress={() => go('search-results')}
            className="flex-row px-4 py-3 border-b border-gray-100"
          >
            {tab === 'Đã lưu' ? (
              <Star size={18} color={colors.star} fill={colors.star} style={{ marginTop: 2 }} />
            ) : (
              <Clock size={18} color={colors.textMuted} style={{ marginTop: 2 }} />
            )}
            <View className="flex-1 ml-3">
              <Text className="text-[15px] font-semibold text-ink">{place.name}</Text>
              <Text className="text-xs text-muted mt-0.5" numberOfLines={2}>
                {place.km} · {place.address}
              </Text>
              {'hint' in place ? (
                <View className="flex-row items-center mt-1">
                  <Star size={12} color={colors.primary} fill={colors.primary} />
                  <Text className="text-xs text-brand-700 ml-1">{place.hint}</Text>
                </View>
              ) : null}
            </View>
            <Pressable
              onPress={() => go('save-route')}
              accessibilityLabel="Tùy chọn"
              className="w-11 h-11 items-center justify-center -mr-3"
            >
              <EllipsisVertical size={18} color={colors.textMuted} />
            </Pressable>
          </Pressable>
        ))}
      </ScrollView>

      {/* Floating "choose on map" pill */}
      <View
        className="absolute left-0 right-0 items-center"
        style={{ bottom: Math.max(insets.bottom, 16) + 8 }}
      >
        <Pressable
          accessibilityRole="button"
          className="flex-row items-center bg-white rounded-full px-5 min-h-[44px] border border-gray-200"
        >
          <MapIcon size={16} color={colors.text} />
          <Text className="text-sm font-semibold text-ink ml-2">Chọn trên bản đồ</Text>
        </Pressable>
      </View>
    </View>
  );
}
