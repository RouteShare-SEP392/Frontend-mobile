// B25 Rest Stop Check-in / Check-out (3.2.25 AF-3).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Coffee } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ModalFrame } from '../../kit/layout';
import { Button, KeyValue } from '../../kit/primitives';
import { useGo } from '../../navigation';

export function RestStopModal() {
  const go = useGo();
  const [arrived, setArrived] = useState(false);
  return (
    <ModalFrame title="Trạm dừng nghỉ Cầu Sài Gòn">
      <View className="flex-row items-center mb-3">
        <Coffee size={22} color={colors.warning} />
        <Text className="text-sm text-muted ml-2">Điểm dừng 1 · dự kiến 07:30, nghỉ 5 phút</Text>
      </View>
      {arrived ? (
        <View className="bg-amber-50 rounded-xl p-3 mb-4">
          <KeyValue label="Đã đến lúc" value="07:31" />
          <KeyValue label="Đã nghỉ" value="03:12" />
        </View>
      ) : null}
      {arrived ? (
        <Button label="Rời điểm dừng" onPress={() => go('active-trip', 'replace')} />
      ) : (
        <Button label="Đã đến điểm dừng" onPress={() => setArrived(true)} />
      )}
    </ModalFrame>
  );
}
