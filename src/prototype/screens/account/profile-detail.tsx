// B10 Profile Detail ("Thông tin cá nhân") — read-only profile, role, verification, Trust Score (3.2.3).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { BadgeCheck, KeyRound, ShieldCheck, Smartphone } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import {
  Avatar,
  Badge,
  Card,
  Divider,
  KeyValue,
  ListRow,
  SectionTitle,
} from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { ME } from '../../mock/data';
import { useGo } from '../../navigation';

export function ProfileDetailScreen() {
  const go = useGo();
  return (
    <ProtoScreen
      title="Thông tin cá nhân"
      footer={<Button onPress={() => go('edit-profile')}>Chỉnh sửa hồ sơ</Button>}
    >
      <View className="items-center mb-4">
        <Avatar name={ME.name} size={88} />
        <Text className="text-xl font-bold text-ink mt-3">{ME.name}</Text>
        <View className="flex-row mt-2">
          <Badge label="Hành khách" />
          <View className="w-2" />
          <Badge label="Tài xế" tone="accent" />
        </View>
      </View>
      <Pressable onPress={() => go('trust-score')}>
        <Card className="flex-row items-center bg-primary-soft border-primary-soft">
          <Icon icon={ShieldCheck} size="xl" tone="primary" />
          <View className="flex-1 ml-3">
            <Text className="text-sm text-primary">Trust Score</Text>
            <Text className="text-2xl font-bold text-primary-strong">{ME.trustScore}/100</Text>
          </View>
          <Text className="text-sm font-semibold text-primary">Chi tiết</Text>
        </Card>
      </Pressable>

      <SectionTitle title="Hồ sơ" />
      <Card>
        <KeyValue label="Giới tính" value={ME.gender} />
        <KeyValue label="Ngày sinh" value={ME.dob} />
        <KeyValue label="Nơi làm việc / trường" value={ME.workplace} />
        <View className="flex-row items-center justify-end">
          <Badge label="Chưa xác minh" tone="warning" />
        </View>
        <KeyValue label="Giới thiệu" value={ME.bio} />
      </Card>

      <SectionTitle title="Tài khoản" />
      <Card className="py-1">
        <KeyValue label="Email" value={ME.email} />
        <KeyValue label="Mã người dùng" value={ME.id} />
        <KeyValue label="Tham gia" value={ME.joined} />
        <KeyValue label="Trạng thái" value="Đang hoạt động" />
        <Divider />
        <ListRow
          icon={Smartphone}
          title="Số điện thoại"
          subtitle={ME.phone}
          right={<Icon icon={BadgeCheck} size="md" tone="primary" />}
          onPress={() => go('change-phone')}
        />
        <Divider />
        <ListRow icon={KeyRound} title="Đổi mật khẩu" onPress={() => go('change-password')} />
      </Card>
    </ProtoScreen>
  );
}
