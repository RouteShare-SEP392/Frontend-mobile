// B11 Change Password (3.2.3 AF-2).
import React from 'react';
import { ProtoScreen } from '../../kit/layout';
import { Field } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

export function ChangePasswordScreen() {
  const go = useGo();
  return (
    <ProtoScreen
      title="Đổi mật khẩu"
      background="bg-surface"
      footer={<Button onPress={() => go('profile-detail', 'replace')}>Lưu mật khẩu mới</Button>}
    >
      <Field label="Mật khẩu hiện tại" secureTextEntry placeholder="••••••••" />
      <Field label="Mật khẩu mới" secureTextEntry placeholder="Ít nhất 8 ký tự" />
      <Field label="Xác nhận mật khẩu mới" secureTextEntry placeholder="Nhập lại mật khẩu mới" />
    </ProtoScreen>
  );
}
