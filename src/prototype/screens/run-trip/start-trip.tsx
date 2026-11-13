// B24 Start Trip Confirmation — early / eligible / overdue states, ±15 min window (3.2.24).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { ModalFrame } from '../../kit/layout';
import { Segmented } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

const STATES = ['Quá sớm', 'Có thể bắt đầu', 'Quá giờ'];

export function StartTripModal() {
  const go = useGo();
  const [state, setState] = useState(STATES[1]);
  return (
    <ModalFrame title="Bắt đầu chuyến?">
      <Segmented options={STATES} value={state} onChange={setState} />
      <View className="my-4">
        {state === 'Quá sớm' ? (
          <Text className="text-sm text-ink">
            Bạn có thể bắt đầu từ 06:50 (15 phút trước giờ đi 07:05).
          </Text>
        ) : state === 'Có thể bắt đầu' ? (
          <Text className="text-sm text-ink">
            2 hành khách sẽ được thông báo và thấy vị trí xe của bạn. Vị trí chỉ chia sẻ khi ứng
            dụng đang mở.
          </Text>
        ) : (
          <Text className="text-sm text-danger-strong">
            Đã quá 15 phút sau giờ đi. Chuyến sẽ chuyển sang hết hạn nếu không bắt đầu ngay.
          </Text>
        )}
      </View>
      <Button disabled={state === 'Quá sớm'} onPress={() => go('active-trip', 'replace')}>
        Bắt đầu chuyến
      </Button>
      <Button
        variant="outline"
        className="mt-2"
        onPress={() => go('driver-trip-detail', 'replace')}
      >
        Để sau
      </Button>
    </ModalFrame>
  );
}
