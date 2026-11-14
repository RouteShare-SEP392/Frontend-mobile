// B25 Rest Stop Check-in / Check-out (3.2.25 AF-3).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Coffee } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ModalFrame } from '../../kit/layout';
import { KeyValue } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

export function RestStopModal() {
  const go = useGo();
  const [arrived, setArrived] = useState(false);
  return (
    <ModalFrame title="Trạm dừng nghỉ Cầu Sài Gòn">
      <View className="flex-row items-center mb-3">
        <Icon icon={Coffee} size="lg" tone="warning" />
        <Text className="text-sm text-muted ml-2">Điểm dừng 1 · dự kiến 07:30, nghỉ 5 phút</Text>
      </View>
      {arrived ? (
        <View className="bg-warning-soft rounded-xl p-3 mb-4">
          <KeyValue label="Đã đến lúc" value="07:31" />
          <KeyValue label="Đã nghỉ" value="03:12" />
        </View>
      ) : null}
      {arrived ? (
        <Button onPress={() => go('active-trip', 'replace')}>Rời điểm dừng</Button>
      ) : (
        <Button onPress={() => setArrived(true)}>Đã đến điểm dừng</Button>
      )}
    </ModalFrame>
  );
}
