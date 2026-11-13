// SRS #48 Rate Passengers — one batch UI, per-booking stars; reason at ≤ 2 stars (3.2.29 AF-2).
import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Card, Stars } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { PersonRow } from '../../kit/composites';
import { PASSENGERS } from '../../mock/data';
import { useGo } from '../../navigation';

export function RatePassengersScreen() {
  const go = useGo();
  const riders = PASSENGERS.filter((p) => p.status !== 'PENDING');
  const [stars, setStars] = useState<Record<string, number>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const missingReason = riders.some(
    (r) => (stars[r.id] ?? 0) > 0 && stars[r.id] <= 2 && !reasons[r.id]?.trim(),
  );

  return (
    <ProtoScreen
      title="Đánh giá hành khách"
      footer={
        <>
          <Button
            disabled={missingReason || Object.keys(stars).length === 0}
            onPress={() => go('my-trips', 'replace')}
          >
            Gửi đánh giá
          </Button>
          <Button variant="outline" className="mt-2" onPress={() => go('my-trips', 'replace')}>
            Để sau
          </Button>
        </>
      }
    >
      <Text className="text-sm text-muted mb-3">
        Không bắt buộc. Khách hủy hoặc vắng mặt không được đánh giá.
      </Text>
      {riders.map((rider) => {
        const value = stars[rider.id] ?? 0;
        return (
          <Card key={rider.id} className="mb-3">
            <PersonRow name={rider.name} caption={`${rider.pickup} → ${rider.dropoff}`} />
            <View className="items-center mt-3">
              <Stars
                value={value}
                size="xl"
                onChange={(n) => setStars({ ...stars, [rider.id]: n })}
              />
            </View>
            {value > 0 && value <= 2 ? (
              <TextInput
                value={reasons[rider.id] ?? ''}
                onChangeText={(text) => setReasons({ ...reasons, [rider.id]: text })}
                placeholder="Lý do (bắt buộc khi từ 2 sao trở xuống)"
                placeholderTextColor={colors.textSubtle}
                multiline
                className="mt-3 border border-danger/50 rounded-xl px-3 py-2 min-h-[72px] text-[15px] text-ink"
              />
            ) : null}
          </Card>
        );
      })}
    </ProtoScreen>
  );
}
