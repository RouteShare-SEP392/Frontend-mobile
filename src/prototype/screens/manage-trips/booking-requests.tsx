// SRS #39 Booking Requests — passenger profile, Trust Score, segment; approve / reject (3.2.12).
import React from 'react';
import { Text, View } from 'react-native';
import { Timer } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Badge, Button, Card, KeyValue } from '../../kit/primitives';
import { PersonRow } from '../../kit/composites';
import { PASSENGERS, formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

export function BookingRequestsScreen() {
  const go = useGo();
  const requests = [
    PASSENGERS[2],
    { ...PASSENGERS[1], id: 'p4', name: 'Hoàng Bảo Ngọc', trustScore: 62 },
  ];
  return (
    <ProtoScreen title="Yêu cầu đặt chỗ" subtitle="Chuyến T2 16/11 · 07:05 · còn 1 ghế">
      {requests.map((request, index) => (
        <Card key={request.id} className="mb-3">
          <PersonRow name={request.name} caption={`${request.rating} ★ · 12 chuyến`} />
          <View className="flex-row items-center mt-3">
            <Badge
              label={`Trust Score ${request.trustScore}`}
              tone={request.trustScore >= 70 ? 'success' : 'warning'}
            />
            <View className="flex-row items-center ml-auto">
              <Timer size={14} color={colors.warning} />
              <Text className="text-xs text-amber-700 ml-1">
                Hết hạn sau {index === 0 ? '14' : '42'} phút
              </Text>
            </View>
          </View>
          <View className="bg-gray-50 rounded-xl p-3 mt-3">
            <KeyValue label="Chặng" value={`${request.pickup} → ${request.dropoff}`} />
            <KeyValue label="Ghế" value={`${request.seats}`} />
            <KeyValue label="Chi phí ước tính" value={formatVnd(request.fare)} />
          </View>
          <View className="flex-row mt-3">
            <Button
              label="Từ chối"
              variant="ghost"
              className="flex-1 mr-2"
              onPress={() => go('reject-reason')}
            />
            <Button
              label="Duyệt"
              className="flex-1"
              onPress={() => go('driver-trip-detail', 'replace')}
            />
          </View>
        </Card>
      ))}
      <Text className="text-xs text-muted">
        Khi duyệt một yêu cầu, các yêu cầu khác không còn đủ ghế trên chặng sẽ tự bị từ chối với lý
        do “Hết ghế”.
      </Text>
    </ProtoScreen>
  );
}
