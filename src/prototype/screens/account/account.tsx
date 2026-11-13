// SRS #19 Account — personal settings hub ("Tài khoản" tab).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import {
  CalendarClock,
  Car,
  History,
  IdCard,
  LogOut,
  Phone,
  Receipt,
  ShieldCheck,
  Star,
  TrendingUp,
  Wallet,
} from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Avatar, Card, Divider, ListRow, SectionTitle } from '../../kit/primitives';
import { ME } from '../../mock/data';
import { useGo } from '../../navigation';

export function AccountScreen() {
  const go = useGo();
  return (
    <ProtoScreen bare>
      <Text className="text-2xl font-bold text-ink mb-4">Tài khoản</Text>
      <Pressable onPress={() => go('profile-detail')}>
        <Card className="flex-row items-center">
          <Avatar name={ME.name} size={56} />
          <View className="flex-1 ml-3">
            <Text className="text-lg font-bold text-ink">{ME.name}</Text>
            <Text className="text-xs text-muted">{ME.email}</Text>
            <View className="flex-row items-center mt-1">
              <ShieldCheck size={14} color={colors.primary} />
              <Text className="text-xs font-semibold text-brand-700 ml-1">
                Trust Score {ME.trustScore}
              </Text>
              <Star size={14} color={colors.star} fill={colors.star} style={{ marginLeft: 10 }} />
              <Text className="text-xs font-semibold text-ink ml-1">{ME.rating}</Text>
            </View>
          </View>
        </Card>
      </Pressable>

      <SectionTitle title="Chuyến đi" />
      <Card className="py-1">
        <ListRow
          Icon={CalendarClock}
          title="Lịch trình cố định"
          onPress={() => go('recurring-routes')}
        />
        <Divider />
        <ListRow Icon={History} title="Lịch sử chuyến đi" onPress={() => go('trip-history')} />
        <Divider />
        <ListRow Icon={Receipt} title="Lịch sử chi phí" onPress={() => go('receipts')} />
      </Card>

      <SectionTitle title="Ví" />
      <Card className="py-1">
        <ListRow
          Icon={Wallet}
          title="Chi tiết ví"
          subtitle="Số dư 450.000 đ"
          onPress={() => go('wallet')}
        />
      </Card>

      <SectionTitle title="Tài xế" />
      <Card className="py-1">
        <ListRow
          Icon={IdCard}
          title="Hồ sơ tài xế"
          subtitle="Đã duyệt"
          onPress={() => go('driver-registration')}
        />
        <Divider />
        <ListRow Icon={Car} title="Phương tiện của tôi" onPress={() => go('my-vehicles')} />
        <Divider />
        <ListRow Icon={TrendingUp} title="Thu nhập" onPress={() => go('earnings')} />
      </Card>

      <SectionTitle title="An toàn" />
      <Card className="py-1">
        <ListRow
          Icon={Phone}
          title="Liên hệ khẩn cấp"
          subtitle="2 liên hệ"
          onPress={() => go('emergency-contacts')}
        />
      </Card>

      <Card className="py-1 mt-5">
        <ListRow Icon={LogOut} title="Đăng xuất" danger onPress={() => go('login', 'replace')} />
      </Card>
    </ProtoScreen>
  );
}
