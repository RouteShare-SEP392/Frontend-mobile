// B11 Change Password (3.2.3 AF-2).
import React from 'react';
import { ProtoScreen } from '../../kit/layout';
import { Button, Field } from '../../kit/primitives';
import { useGo } from '../../navigation';

export function ChangePasswordScreen() {
  const go = useGo();
  return (
    <ProtoScreen
      title="Đổi mật khẩu"
      background="bg-white"
      footer={<Button label="Lưu mật khẩu mới" onPress={() => go('profile-detail', 'replace')} />}
    >
      <Field label="Mật khẩu hiện tại" secureTextEntry placeholder="••••••••" />
      <Field label="Mật khẩu mới" secureTextEntry placeholder="Ít nhất 8 ký tự" />
      <Field label="Xác nhận mật khẩu mới" secureTextEntry placeholder="Nhập lại mật khẩu mới" />
    </ProtoScreen>
  );
}
