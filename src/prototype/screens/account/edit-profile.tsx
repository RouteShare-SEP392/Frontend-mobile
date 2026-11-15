// SRS #20 Edit Profile — avatar, name, gender (locked after first trip), DOB, bio, workplace.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Camera, Lock } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Avatar, Field } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { ME } from '../../mock/data';
import { useGo } from '../../navigation';

export function EditProfileScreen() {
  const go = useGo();
  return (
    <ProtoScreen
      title="Chỉnh sửa hồ sơ"
      background="bg-surface"
      footer={<Button onPress={() => go('profile-detail', 'replace')}>Lưu thay đổi</Button>}
    >
      <Pressable
        className="items-center mb-6"
        accessibilityRole="button"
        accessibilityLabel="Thay đổi ảnh đại diện"
      >
        <Avatar name={ME.name} size={88} />
        <View className="flex-row items-center mt-2">
          <Icon icon={Camera} size="sm" tone="primary" />
          <Text className="text-sm font-semibold text-primary ml-1">Thay đổi ảnh đại diện</Text>
        </View>
        <Text className="text-[11px] text-muted mt-1">JPG hoặc PNG, tối đa 5 MB</Text>
      </Pressable>
      <Field label="Họ và tên" defaultValue={ME.name} maxLength={50} />
      <View className="mb-4">
        <Text className="text-sm font-medium text-ink mb-1.5">Giới tính</Text>
        <View className="flex-row items-center min-h-[48px] rounded-xl bg-neutral-100 px-4">
          <Text className="flex-1 text-[15px] text-muted">{ME.gender}</Text>
          <Icon icon={Lock} size="sm" tone="muted" />
        </View>
        <Text className="text-xs text-muted mt-1">Không thể đổi sau chuyến đi đầu tiên.</Text>
      </View>
      <Field label="Ngày sinh" defaultValue={ME.dob} />
      <Field label="Nơi làm việc / trường học" defaultValue={ME.workplace} />
      <Field label="Giới thiệu bản thân" defaultValue={ME.bio} multiline maxLength={500} />
    </ProtoScreen>
  );
}
