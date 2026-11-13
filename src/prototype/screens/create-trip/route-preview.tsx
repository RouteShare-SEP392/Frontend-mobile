// SRS #36 Route Preview — calculated route, distance, duration; confirm & publish.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ProtoScreen } from '../../kit/layout';
import { MapMock } from '../../kit/map-mock';
import { Card, KeyValue, SectionTitle, Stat } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { RouteTimeline, StepProgress } from '../../kit/composites';
import { useGo } from '../../navigation';

export function RoutePreviewScreen() {
  const go = useGo();
  return (
    <ProtoScreen
      title="Xem trước & đăng"
      footer={
        <>
          <Button onPress={() => go('emergency-contact-gate')}>Đăng chuyến đi</Button>
          <Pressable
            onPress={() => go('route-stops')}
            className="items-center min-h-[44px] justify-center mt-1"
          >
            <Text className="text-sm font-semibold text-primary">Sửa lộ trình và đơn giá</Text>
          </Pressable>
        </>
      }
    >
      <StepProgress step={4} total={4} label="Kiểm tra lại" />
      <View className="-mx-4 mb-4">
        <MapMock height={200} stops={1} />
      </View>
      <Card className="flex-row p-0">
        <Stat label="Quãng đường" value="18,6 km" />
        <Stat label="Thời gian" value="42 phút" />
        <Stat label="Ghế" value="3" />
      </Card>
      <SectionTitle title="Lịch trình" />
      <Card>
        <RouteTimeline
          points={[
            { label: 'Vincom Thủ Đức', time: '07:05', kind: 'origin' },
            { label: 'Trạm dừng nghỉ Cầu Sài Gòn', time: '07:30', kind: 'rest' },
            { label: 'Chợ Bến Thành', time: '07:47', kind: 'dropoff' },
          ]}
        />
      </Card>
      <SectionTitle title="Thông tin chuyến" />
      <Card>
        <KeyValue label="Ngày" value="Thứ 2, 16/11/2026" />
        <KeyValue label="Phương tiện" value="Toyota Vios · 51H-123.45" />
        <KeyValue label="Đơn giá" value="3.400 đ/km" />
        <KeyValue label="Duyệt yêu cầu" value="Tôi tự duyệt" />
        <KeyValue label="Phí nền tảng" value="10% (chốt khi đăng)" />
      </Card>
    </ProtoScreen>
  );
}
