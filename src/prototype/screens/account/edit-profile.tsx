// SRS #20 Edit Profile — avatar, name, gender (locked after first trip), DOB, bio, workplace.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Camera, Lock } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Avatar, Button, Field } from '../../kit/primitives';
import { ME } from '../../mock/data';
import { useGo } from '../../navigation';

export function EditProfileScreen() {
  const go = useGo();
  return (
    <ProtoScreen
      title="Chỉnh sửa hồ sơ"
      background="bg-white"
      footer={<Button label="Lưu thay đổi" onPress={() => go('profile-detail', 'replace')} />}
    >
      <Pressable
        className="items-center mb-6"
        accessibilityRole="button"
        accessibilityLabel="Thay đổi ảnh đại diện"
      >
        <Avatar name={ME.name} size={88} />
        <View className="flex-row items-center mt-2">
          <Camera size={16} color={colors.primary} />
          <Text className="text-sm font-semibold text-brand-700 ml-1">Thay đổi ảnh đại diện</Text>
        </View>
        <Text className="text-[11px] text-muted mt-1">JPG hoặc PNG, tối đa 5 MB</Text>
      </Pressable>
      <Field label="Họ và tên" defaultValue={ME.name} maxLength={50} />
      <View className="mb-4">
        <Text className="text-sm font-medium text-ink mb-1.5">Giới tính</Text>
        <View className="flex-row items-center min-h-[48px] rounded-xl bg-gray-100 px-4">
          <Text className="flex-1 text-[15px] text-muted">{ME.gender}</Text>
          <Lock size={16} color={colors.textMuted} />
        </View>
        <Text className="text-xs text-muted mt-1">Không thể đổi sau chuyến đi đầu tiên.</Text>
      </View>
      <Field label="Ngày sinh" defaultValue={ME.dob} />
      <Field label="Nơi làm việc / trường học" defaultValue={ME.workplace} />
      <Field label="Giới thiệu bản thân" defaultValue={ME.bio} multiline maxLength={500} />
    </ProtoScreen>
  );
}
