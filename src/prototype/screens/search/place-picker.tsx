// SRS #8 Pick-up / Drop-off Picker — map + search + time window + seats.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Clock, LocateFixed, MapPin, Users } from 'lucide-react-native';
import { colors, mapColors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { MapMock } from '../../kit/map-mock';
import { Button, Chip, Divider } from '../../kit/primitives';
import { useGo } from '../../navigation';

const PLACES = ['Ngã tư Thủ Đức', 'ĐH FPT TP.HCM', 'Chợ Bến Thành', 'Landmark 81'];

export function PlacePickerScreen() {
  const go = useGo();
  const [day, setDay] = useState('Hôm nay');
  return (
    <ProtoScreen
      title="Tìm chuyến đi chung"
      scroll={false}
      footer={
        <>
          <Button label="Tìm chuyến" onPress={() => go('search-results')} />
          <Pressable
            onPress={() => go('save-route')}
            className="items-center min-h-[44px] justify-center mt-1"
          >
            <Text className="text-sm font-semibold text-brand-700">Lưu vào Lịch cố định</Text>
          </Pressable>
        </>
      }
    >
      <MapMock height={230} userDot label="Chạm bản đồ để chọn điểm" />
      <View className="flex-1 bg-white rounded-t-3xl -mt-5 px-4 pt-4">
        <View className="border border-gray-200 rounded-2xl px-3">
          <View className="flex-row items-center min-h-[52px]">
            <MapPin size={18} color={mapColors.pickup} fill={mapColors.pickup} />
            <Text className="flex-1 ml-2 text-[15px] text-ink">Ngã tư Thủ Đức</Text>
            <LocateFixed size={18} color={colors.textMuted} />
          </View>
          <Divider />
          <View className="flex-row items-center min-h-[52px]">
            <MapPin size={18} color={mapColors.dropoff} fill={mapColors.dropoff} />
            <Text className="flex-1 ml-2 text-[15px] text-muted">Chọn điểm trả</Text>
          </View>
        </View>
        <View className="flex-row mt-3">
          {['Hôm nay', 'Ngày mai', 'T2 16/11'].map((option) => (
            <Chip
              key={option}
              label={option}
              selected={day === option}
              onPress={() => setDay(option)}
            />
          ))}
        </View>
        <View className="flex-row">
          <View className="flex-1 flex-row items-center bg-gray-100 rounded-xl px-3 min-h-[44px] mr-2">
            <Clock size={16} color={colors.textMuted} />
            <Text className="text-sm text-ink ml-2">07:00 – 07:45</Text>
          </View>
          <View className="flex-row items-center bg-gray-100 rounded-xl px-3 min-h-[44px]">
            <Users size={16} color={colors.textMuted} />
            <Text className="text-sm text-ink ml-2">1 ghế</Text>
          </View>
        </View>
        <Text className="text-xs font-bold text-muted uppercase mt-4 mb-1">Địa điểm gợi ý</Text>
        {PLACES.map((place) => (
          <Pressable key={place} className="flex-row items-center min-h-[44px]">
            <MapPin size={16} color={colors.textMuted} />
            <Text className="text-[15px] text-ink ml-2">{place}</Text>
          </Pressable>
        ))}
      </View>
    </ProtoScreen>
  );
}
