// B12 Change Phone Number — re-enter password, OTP to the new number (3.2.3 AF-3).
import React, { useState } from 'react';
import { Text } from 'react-native';
import { ProtoScreen } from '../../kit/layout';
import { Field } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { StepProgress } from '../../kit/composites';
import { useGo } from '../../navigation';

export function ChangePhoneScreen() {
  const go = useGo();
  const [step, setStep] = useState(1);
  return (
    <ProtoScreen title="Đổi số điện thoại" background="bg-surface">
      <StepProgress step={step} total={2} label={step === 1 ? 'Nhập số mới' : 'Xác minh OTP'} />
      {step === 1 ? (
        <>
          <Field label="Mật khẩu hiện tại" secureTextEntry placeholder="••••••••" />
          <Field label="Số điện thoại mới" keyboardType="phone-pad" placeholder="09xx xxx xxx" />
          <Button onPress={() => setStep(2)}>Gửi mã OTP</Button>
        </>
      ) : (
        <>
          <Text className="text-sm text-muted mb-4">Mã đã gửi tới 093 *** 4567</Text>
          <Field label="Mã OTP" keyboardType="number-pad" maxLength={6} placeholder="6 chữ số" />
          <Button onPress={() => go('profile-detail', 'replace')}>Xác nhận</Button>
        </>
      )}
    </ProtoScreen>
  );
}
