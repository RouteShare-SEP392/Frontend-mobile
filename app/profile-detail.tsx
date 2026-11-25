import React, { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PenLine, type LucideIcon } from 'lucide-react-native';
import { Calendar, Info, Mail, Phone, RefreshCw, Sparkles } from '@/components/ui/solid-icons';
import { ProfileWash } from '@/components/profile/profile-wash';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useProfile } from '@/hooks/use-profile';
import { formatVietnamDisplayDate } from '@/lib/trip-calendar';

const GENDER_LABELS: Record<string, string> = { MALE: 'Nam', FEMALE: 'Nữ', OTHER: 'Khác' };

function ProfileFact({ icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <View className="min-h-12 flex-row items-start gap-3 py-2">
      <View className="w-7 items-center pt-0.5">
        <Icon icon={icon} size="md" tone="muted" />
      </View>
      <View className="min-w-0 flex-1">
        <Text className="text-xs text-muted">{label}</Text>
        <Text className="mt-0.5 text-sm font-semibold text-ink">{value}</Text>
      </View>
    </View>
  );
}

export default function ProfileDetailScreen() {
  const router = useRouter();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const { dbUser, profile, fullName, email, phone, avatarUrl, initials, loading, refetch } =
    useProfile();
  const verified = dbUser?.isPhoneVerified;
  const createdAt = dbUser?.createdAt ? formatVietnamDisplayDate(dbUser.createdAt) : 'Mới tham gia';
  const dateOfBirth = formatVietnamDisplayDate(profile?.dateOfBirth) || 'Chưa cập nhật';
  const gender = profile?.gender
    ? GENDER_LABELS[profile.gender] || profile.gender
    : 'Chưa cập nhật';

  return (
    <Screen
      scroll
      background="canvas"
      contentClassName="pb-6"
      header={
        <ScreenHeader
          title="Thông tin cá nhân"
          variant="plain"
          right={
            <IconButton
              icon={RefreshCw}
              accessibilityLabel="Làm mới"
              loading={loading}
              onPress={() => {
                setFailedAvatarUrl(null);
                void refetch();
              }}
            />
          }
        />
      }
    >
      <View className="relative px-5 pb-5 pt-4">
        <ProfileWash />
        <View className="flex-row items-center gap-3.5">
          {avatarUrl && avatarUrl !== failedAvatarUrl ? (
            <Image
              key={avatarUrl}
              source={{ uri: avatarUrl }}
              onError={() => setFailedAvatarUrl(avatarUrl)}
              className="h-16 w-16 rounded-full bg-surface-muted"
            />
          ) : (
            <View className="h-16 w-16 items-center justify-center rounded-full bg-primary-soft">
              <Text className="text-xl font-bold text-primary">{initials}</Text>
            </View>
          )}
          <View className="min-w-0 flex-1">
            <Text className="text-2xl font-bold text-ink">{fullName}</Text>
            <Text
              className={`mt-1 text-xs font-semibold ${verified ? 'text-success' : 'text-warning-strong'}`}
            >
              {verified ? 'Đã xác minh SĐT' : 'Chưa xác minh SĐT'}
            </Text>
            {dbUser?.isDriverApproved ? (
              <Text className="mt-1 text-xs font-semibold text-primary">Tài xế đã duyệt</Text>
            ) : null}
          </View>
        </View>
        <Button
          variant="secondary"
          leftIcon={PenLine}
          className="mt-4 self-start"
          onPress={() => router.push('/edit-profile')}
        >
          Chỉnh sửa hồ sơ
        </Button>
      </View>

      <View className="gap-5 px-5">
        <View>
          <Text accessibilityRole="header" className="mb-1 text-base font-bold text-ink">
            Thông tin liên hệ &amp; đăng nhập
          </Text>
          <ProfileFact icon={Mail} label="Địa chỉ Email" value={email} />
          <ProfileFact icon={Phone} label="Số điện thoại" value={phone} />
        </View>
        <View>
          <Text accessibilityRole="header" className="mb-1 text-base font-bold text-ink">
            Hồ sơ cá nhân
          </Text>
          <ProfileFact icon={Calendar} label="Ngày sinh" value={dateOfBirth} />
          <ProfileFact icon={Sparkles} label="Giới tính" value={gender} />
          <ProfileFact
            icon={Info}
            label="Tiểu sử"
            value={profile?.bio || 'Chưa có tiểu sử giới thiệu bản thân.'}
          />
        </View>
        <View className="flex-row flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border py-3">
          <Text className="text-sm text-muted">Ngày tham gia</Text>
          <Text className="text-sm font-semibold text-ink">{createdAt}</Text>
        </View>
      </View>
    </Screen>
  );
}
