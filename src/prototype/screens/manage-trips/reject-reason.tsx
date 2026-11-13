// B23 Reject Booking Reason — three editable suggestions (3.2.12 AF-1).
import React, { useState } from 'react';
import { ModalFrame } from '../../kit/layout';
import { Chip, Field } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';
import { View } from 'react-native';

const SUGGESTIONS = [
  'Điểm đón nằm ngoài lộ trình của tôi.',
  'Xe đã đủ người cho chặng này.',
  'Tôi không thể đón đúng giờ bạn chọn.',
];

export function RejectReasonModal() {
  const go = useGo();
  const [reason, setReason] = useState(SUGGESTIONS[0]);
  return (
    <ModalFrame title="Từ chối yêu cầu">
      <View className="mb-2">
        {SUGGESTIONS.map((item) => (
          <Chip
            key={item}
            label={item}
            selected={reason === item}
            onPress={() => setReason(item)}
          />
        ))}
      </View>
      <Field label="Lý do gửi hành khách" multiline value={reason} onChangeText={setReason} />
      <Button
        variant="danger"
        disabled={reason.trim().length === 0}
        onPress={() => go('booking-requests', 'replace')}
      >
        Xác nhận từ chối
      </Button>
    </ModalFrame>
  );
}
