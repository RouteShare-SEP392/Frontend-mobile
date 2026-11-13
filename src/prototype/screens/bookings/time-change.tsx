// B7 Confirm Departure Time Change — passenger accepts/declines within Y hours (UC-16, 3.2.17).
import React from 'react';
import { Text, View } from 'react-native';
import { ArrowRight, Clock } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Button, Card, KeyValue } from '../../kit/primitives';
import { TRIPS } from '../../mock/data';
import { useGo } from '../../navigation';

export function TimeChangeScreen() {
  const go = useGo();
  const trip = TRIPS[0];
  return (
    <ProtoScreen
      title="Tài xế đổi giờ khởi hành"
      footer={
        <>
          <Button label="Đồng ý giờ mới" onPress={() => go('booking-detail', 'replace')} />
          <Button
            label="Từ chối & hủy đặt chỗ"
            variant="ghost"
            className="mt-2"
            onPress={() => go('my-bookings', 'replace')}
          />
        </>
      }
    >
      <View className="items-center py-4">
        <View className="w-16 h-16 rounded-full bg-amber-50 items-center justify-center">
          <Clock size={30} color={colors.warning} />
        </View>
        <View className="flex-row items-center mt-5">
          <Text className="text-2xl font-bold text-muted line-through">07:15</Text>
          <ArrowRight size={22} color={colors.text} style={{ marginHorizontal: 12 }} />
          <Text className="text-3xl font-bold text-brand-700">07:45</Text>
        </View>
        <Text className="text-sm text-muted mt-2">{trip.date} · lệch 30 phút</Text>
      </View>
      <Card className="bg-amber-50 border-amber-100">
        <Text className="text-sm text-amber-700 font-semibold">
          Vui lòng phản hồi trước 23:10 hôm nay
        </Text>
        <Text className="text-sm text-ink mt-1">
          Nếu không phản hồi trong 2 giờ, đặt chỗ sẽ tự hủy và được tính là tài xế hủy. Bạn được
          hoàn tiền đầy đủ.
        </Text>
      </Card>
      <Card className="mt-3">
        <KeyValue label="Tài xế" value={trip.driver} />
        <KeyValue label="Điểm đón" value={trip.pickup} />
        <KeyValue label="Giờ hẹn đón mới" value="07:45" strong />
      </Card>
    </ProtoScreen>
  );
}
