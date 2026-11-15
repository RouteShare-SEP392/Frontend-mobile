// SRS #28 Co-rider Approval — accept/decline a new passenger on a shared segment (3.2.16).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Timer } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Card, Field, KeyValue, ListRow, Radio, SectionTitle } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { PersonRow } from '../../kit/composites';
import { PASSENGERS } from '../../mock/data';
import { useGo } from '../../navigation';

const REASONS = ['Lộ trình vòng quá xa', 'Tôi cần đến đúng giờ', 'Lý do khác'];

export function CoriderApprovalScreen() {
  const go = useGo();
  const passenger = PASSENGERS[2];
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);

  return (
    <ProtoScreen
      title="Hành khách mới cùng chặng"
      footer={
        declining ? (
          <Button variant="danger" onPress={() => go('notifications', 'replace')}>
            Gửi từ chối
          </Button>
        ) : (
          <View className="flex-row">
            <Button variant="outline" className="flex-1 mr-2" onPress={() => setDeclining(true)}>
              Từ chối
            </Button>
            <Button className="flex-1" onPress={() => go('booking-detail', 'replace')}>
              Đồng ý
            </Button>
          </View>
        )
      }
    >
      <View className="flex-row items-center bg-warning-soft rounded-xl p-3 mb-4">
        <Icon icon={Timer} size="md" tone="warning" />
        <Text className="flex-1 text-sm text-warning-strong ml-2">
          Còn 08:12 để phản hồi. Không phản hồi được tính là đồng ý.
        </Text>
      </View>
      <Card>
        <PersonRow
          name={passenger.name}
          caption={`Trust Score ${passenger.trustScore}`}
          rating={passenger.rating}
        />
      </Card>
      <SectionTitle title="Ảnh hưởng tới chuyến của bạn" />
      <Card>
        <KeyValue label="Điểm đón thêm" value={passenger.pickup} />
        <KeyValue label="Thời gian đến nơi" value="+12 phút (08:07)" />
        <KeyValue label="Chi phí của bạn" value="Giảm 4.500 đ" strong />
      </Card>
      {declining ? (
        <>
          <SectionTitle title="Lý do từ chối" />
          <Card className="py-1">
            {REASONS.map((item) => (
              <ListRow
                key={item}
                title={item}
                onPress={() => setReason(item)}
                right={<Radio on={reason === item} />}
              />
            ))}
          </Card>
          {reason === 'Lý do khác' ? (
            <View className="mt-3">
              <Field label="Mô tả" multiline />
            </View>
          ) : null}
          <Text className="text-xs text-muted mt-2">
            Chỉ được từ chối khi thời gian trễ thêm vượt quá 10 phút.
          </Text>
        </>
      ) : null}
    </ProtoScreen>
  );
}
