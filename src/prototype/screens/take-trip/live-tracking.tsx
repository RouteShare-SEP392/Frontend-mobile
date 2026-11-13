// SRS #15 Live Tracking Map — layout adapted from Grab "Driver is on the way" on Mobbin:
// map with directions pill + "Trung tâm an toàn" chip, sheet title with minutes on the right,
// driver card with chat pill + call, compliment badges, safety banner, route and cost.
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import {
  Award,
  CarFront,
  ChevronDown,
  DoorOpen,
  KeyRound,
  MessageSquare,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { MapMock } from '../../kit/map-mock';
import { Avatar, Button, Card, KeyValue, Segmented, Stars } from '../../kit/primitives';
import { RouteTimeline } from '../../kit/composites';
import { TRIPS, formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

const PHASES = ['Đang đến', 'Còn 100 m', 'Trên xe'];
const TITLES: Record<string, [string, string]> = {
  'Đang đến': ['Tài xế đang đến', '6 phút'],
  'Còn 100 m': ['Tài xế sắp tới nơi', '1 phút'],
  'Trên xe': ['Đang trên đường tới', '24 phút'],
};

export function LiveTrackingScreen() {
  const go = useGo();
  const router = useRouter();
  const trip = TRIPS[0];
  const [phase, setPhase] = useState(PHASES[0]);
  const [bannerOpen, setBannerOpen] = useState(true);
  const onBoard = phase === 'Trên xe';
  const [title, minutes] = TITLES[phase];

  return (
    <ProtoScreen bare scroll={false}>
      <View>
        <MapMock height={280} vehicle userDot={!onBoard} />
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : go('home'))}
          accessibilityLabel="Thu nhỏ"
          className="absolute left-4 top-4 w-11 h-11 rounded-full bg-white items-center justify-center"
        >
          <ChevronDown size={22} color={colors.text} />
        </Pressable>
        {/* Directions pill (Grab "Go to Footbridge · See directions") */}
        <View className="absolute top-4 left-20 right-4 flex-row items-center bg-white rounded-full px-3 py-2">
          <CarFront size={16} color={colors.primary} />
          <View className="ml-2 flex-1">
            <Text className="text-xs font-bold text-ink" numberOfLines={1}>
              {onBoard ? `Tới ${trip.dropoff}` : `Đón tại ${trip.pickup}`}
            </Text>
            <Text className="text-[11px] text-blue-600">Xem chỉ đường</Text>
          </View>
        </View>
        {/* Safety Center chip (opens SOS / safety tools) */}
        <Pressable
          onPress={() => go('sos')}
          accessibilityRole="button"
          className="absolute left-4 bottom-8 flex-row items-center bg-white rounded-full px-3 min-h-[36px] border border-gray-200"
        >
          <ShieldCheck size={16} color={colors.primary} />
          <Text className="text-xs font-bold text-brand-700 ml-1">Trung tâm an toàn</Text>
        </Pressable>
      </View>

      <ScrollView
        className="flex-1 -mt-5 bg-canvas rounded-t-3xl"
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      >
        <View className="self-center w-10 h-1 rounded-full bg-gray-300 mb-3" />
        <Segmented options={PHASES} value={phase} onChange={setPhase} />

        <View className="flex-row items-start mt-4">
          <View className="flex-1">
            <Text className="text-xl font-bold text-ink">{title}</Text>
            <Text className="text-xs text-muted mt-0.5">
              {trip.pickup} → {trip.dropoff}
            </Text>
          </View>
          <Text className="text-xl font-bold text-ink">{minutes}</Text>
        </View>

        {/* Driver card */}
        <Card className="mt-3">
          <View className="flex-row items-center">
            <Avatar name={trip.driver} size={52} />
            <View className="w-9 h-9 rounded-full bg-brand-50 items-center justify-center -ml-3 border-2 border-white">
              <CarFront size={16} color={colors.primary} />
            </View>
            <View className="flex-1 ml-3">
              <Text className="text-[15px] font-bold text-ink">{trip.plate}</Text>
              <Text className="text-xs text-muted">{trip.vehicle}</Text>
              <View className="flex-row items-center">
                <Text className="text-xs text-ink mr-1">{trip.driver} ·</Text>
                <Stars value={trip.rating} size={11} />
              </View>
            </View>
          </View>
          <View className="flex-row items-center mt-3">
            <Pressable
              onPress={() => go('chat')}
              accessibilityRole="button"
              className="flex-1 flex-row items-center rounded-full border border-gray-200 px-4 min-h-[44px]"
            >
              <MessageSquare size={16} color={colors.textMuted} />
              <Text className="text-sm text-muted ml-2">Nhắn tin cho tài xế</Text>
            </Pressable>
            <Pressable
              accessibilityLabel="Gọi tài xế"
              className="w-11 h-11 rounded-full border border-gray-200 items-center justify-center ml-2"
            >
              <Phone size={18} color={colors.text} />
            </Pressable>
          </View>
          {/* Compliment badges */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3">
            {[
              { Icon: Award, label: 'Đúng giờ', count: 66 },
              { Icon: Sparkles, label: 'Xe sạch sẽ', count: 41 },
            ].map(({ Icon, label, count }) => (
              <View
                key={label}
                className="flex-row items-center bg-gray-50 rounded-xl px-3 py-2 mr-2"
              >
                <Icon size={18} color={colors.warning} />
                <Text className="text-xs font-semibold text-ink ml-1.5">{label}</Text>
                <Text className="text-xs text-muted ml-1">· {count}</Text>
              </View>
            ))}
          </ScrollView>
        </Card>

        {/* Safety banner (Grab "monitors all rides for safety") */}
        {bannerOpen ? (
          <View className="bg-brand-900 rounded-2xl p-4 mt-3">
            <View className="flex-row items-start">
              <ShieldCheck size={18} color={colors.accent} />
              <Text className="flex-1 text-sm font-bold text-white ml-2">
                RouteShare đồng hành cùng mọi chuyến đi
              </Text>
              <Pressable
                onPress={() => setBannerOpen(false)}
                accessibilityLabel="Đóng"
                className="w-8 h-8 items-center justify-center -mt-1 -mr-1"
              >
                <X size={16} color={colors.white} />
              </Pressable>
            </View>
            <Text className="text-xs text-white/80 mt-1 ml-6">
              Vị trí xe chỉ được chia sẻ với hành khách đã xác nhận. Giữ nút SOS 3 giây khi cần trợ
              giúp.
            </Text>
          </View>
        ) : null}

        <View className="flex-row mt-3">
          {onBoard ? (
            <Button
              label="Xuống sớm"
              Icon={DoorOpen}
              variant="ghost"
              className="flex-1 mr-2"
              onPress={() => go('early-exit')}
            />
          ) : (
            <Button
              label="Mã lên xe"
              Icon={KeyRound}
              className="flex-1 mr-2"
              onPress={() => go('boarding-code')}
            />
          )}
          <Button
            label="Chi phí"
            variant="secondary"
            className="flex-1"
            onPress={() => go('fare-breakdown')}
          />
        </View>

        <Card className="mt-3">
          <KeyValue label="Thanh toán" value="Tiền mặt cho tài xế" />
          <KeyValue label="Chi phí hiện tại (ước tính)" value={formatVnd(29183)} strong />
        </Card>
        <Card className="mt-3">
          <RouteTimeline
            points={[
              { label: trip.pickup, time: trip.departAt, kind: 'pickup' },
              { label: trip.dropoff, time: trip.arriveAt, kind: 'dropoff' },
            ]}
          />
          <Text className="text-xs text-muted">
            Điểm trả không đổi được sau khi lên xe; dùng “Xuống sớm” nếu cần.
          </Text>
        </Card>
      </ScrollView>
    </ProtoScreen>
  );
}
