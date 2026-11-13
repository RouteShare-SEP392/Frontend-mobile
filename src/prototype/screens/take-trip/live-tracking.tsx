// SRS #15 Live Tracking Map — vehicle position, ETA, 100 m arrival notice (3.2.25).
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { DoorOpen, KeyRound, ShieldAlert } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { MapMock } from '../../kit/map-mock';
import { Badge, Button, Card, Segmented } from '../../kit/primitives';
import { PersonRow } from '../../kit/composites';
import { TRIPS } from '../../mock/data';
import { useGo } from '../../navigation';

const PHASES = ['Đang đến', 'Còn 100 m', 'Trên xe'];

export function LiveTrackingScreen() {
  const go = useGo();
  const trip = TRIPS[0];
  const [phase, setPhase] = useState(PHASES[0]);
  const onBoard = phase === 'Trên xe';

  return (
    <ProtoScreen
      title="Theo dõi chuyến"
      subtitle={`${trip.plate} · ${trip.vehicle}`}
      scroll={false}
    >
      <View>
        <MapMock height={300} vehicle userDot={!onBoard} />
        <Pressable
          onPress={() => go('sos')}
          accessibilityRole="button"
          accessibilityLabel="SOS khẩn cấp"
          className="absolute right-4 top-4 w-14 h-14 rounded-full bg-red-500 items-center justify-center"
        >
          <ShieldAlert size={24} color={colors.white} />
          <Text className="text-[9px] font-bold text-white">SOS</Text>
        </Pressable>
      </View>
      <ScrollView
        className="flex-1 bg-canvas -mt-5 rounded-t-3xl"
        contentContainerStyle={{ padding: 16 }}
      >
        <Segmented options={PHASES} value={phase} onChange={setPhase} />
        <Card className="mt-3 items-center">
          {phase === 'Còn 100 m' ? <Badge label="Tài xế sắp tới" tone="accent" /> : null}
          <Text className="text-2xl font-bold text-ink mt-1">
            {onBoard
              ? `Đến nơi lúc ${trip.arriveAt}`
              : phase === 'Đang đến'
                ? 'Đón bạn sau 6 phút'
                : 'Tài xế còn cách 100 m'}
          </Text>
          <Text className="text-sm text-muted mt-1">
            {onBoard
              ? `Còn 9,2 km tới ${trip.dropoff}`
              : `Giờ hẹn đón ${trip.departAt} · ${trip.pickup}`}
          </Text>
          {/* talabat-style step progress */}
          <View className="flex-row items-center w-full mt-4">
            {[0, 1, 2].map((step) => (
              <View
                key={step}
                className={`flex-1 h-1.5 rounded-full mx-0.5 ${
                  step <= PHASES.indexOf(phase) ? 'bg-brand-700' : 'bg-gray-200'
                }`}
              />
            ))}
          </View>
        </Card>
        <Card className="mt-3">
          <PersonRow
            name={trip.driver}
            caption={`${trip.rating} ★ · ${trip.plate}`}
            onChat={() => go('chat')}
            onCall={() => undefined}
          />
        </Card>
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
      </ScrollView>
    </ProtoScreen>
  );
}
