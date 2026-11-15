// B19 Receipt Detail — electronic receipt for one booking (UC-20).
import React from 'react';
import { Text, View } from 'react-native';
import { Download } from '@/prototype/icon-styles/solid-icons';
import { RouteShareLogo } from '@/components/icons/routeshare-logo';
import { ProtoScreen } from '../../kit/layout';
import { Card, Divider, KeyValue } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { formatVnd } from '../../mock/data';

export function ReceiptDetailScreen() {
  return (
    <ProtoScreen
      title="Biên nhận điện tử"
      footer={
        <Button leftIcon={Download} variant="secondary">
          Tải biên nhận (PDF)
        </Button>
      }
    >
      <Card>
        <View className="items-center py-2">
          <RouteShareLogo size={40} />
          <Text className="text-xs text-muted mt-2">Biên nhận số RS-2611-0042</Text>
          <Text className="text-3xl font-bold text-ink mt-2">{formatVnd(29183)}</Text>
          <Text className="text-sm text-primary font-semibold">Đã thanh toán · Ví RouteShare</Text>
        </View>
        <Divider />
        <KeyValue label="Ngày" value="13/11/2026 07:58" />
        <KeyValue label="Hành khách" value="Trần Công Tâm" />
        <KeyValue label="Tài xế" value="Nguyễn Minh Khoa" />
        <KeyValue label="Biển số" value="51H‑123.45" />
        <KeyValue label="Chặng" value="Ngã tư Thủ Đức → Bến Thành" />
        <KeyValue label="Quãng đường" value="12,4 km" />
        <Divider />
        <KeyValue label="Chi phí chặng 1 (1 người)" value={formatVnd(20740)} />
        <KeyValue label="Chi phí chặng 2 (2 người)" value={formatVnd(3910)} />
        <KeyValue label="Chi phí chặng 3 (3 người)" value={formatVnd(4533)} />
        <KeyValue label="Tổng cộng" value={formatVnd(29183)} strong />
      </Card>
    </ProtoScreen>
  );
}
