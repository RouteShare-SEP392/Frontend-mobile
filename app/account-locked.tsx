import React from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { useAuth } from '@/context/auth.context';
import { useAccountLock } from '@/hooks/use-account-lock';
import { formatVnd } from '@/lib/cost-estimate';
import { formatVietnamDisplayTimestamp } from '@/lib/trip-calendar';

export default function AccountLockedScreen() {
  const router = useRouter();
  const { signOut } = useAuth();
  const { lock, wallet, loading, failed, refresh } = useAccountLock();

  return (
    <Screen scroll contentClassName="gap-4 px-4 py-6">
      <View className="items-center gap-3">
        <View className="h-16 w-16 items-center justify-center rounded-full bg-danger-soft">
          <Icon icon={Lock} size="lg" tone="danger-strong" />
        </View>
        <Text accessibilityRole="header" className="text-center text-2xl font-bold text-ink">
          Tài khoản bị khoá
        </Text>
        <Text className="text-center text-base text-muted">
          Bạn không thể tạo chuyến, đặt chỗ hoặc nhắn tin. Bạn vẫn rút được tiền trong ví.
        </Text>
      </View>

      {lock ? (
        <Card className="gap-1">
          <Text className="text-sm text-muted">Lý do</Text>
          <Text className="text-base text-ink">{lock.reason}</Text>
          {lock.lockedAt ? (
            <Text className="mt-1 text-sm text-muted">
              Khoá lúc {formatVietnamDisplayTimestamp(lock.lockedAt)}
            </Text>
          ) : null}
        </Card>
      ) : failed ? (
        <ErrorState message="Chưa tải được lý do khoá." onRetry={refresh} />
      ) : loading ? (
        <LoadingState message="Đang tải lý do khoá…" />
      ) : null}

      {wallet ? (
        <Card className="gap-3">
          <View>
            <Text className="text-sm text-muted">Số dư ví</Text>
            <Text className="text-2xl font-bold tabular-nums text-ink">
              {formatVnd(Number(wallet.availableVnd))}
            </Text>
          </View>
          <Button onPress={() => router.push('/wallet-detail')}>Mở ví để rút tiền</Button>
        </Card>
      ) : null}

      <Button variant="outline" onPress={() => router.push('/support-cases')}>
        Liên hệ hỗ trợ
      </Button>
      <Button variant="outline" onPress={() => router.push('/notifications')}>
        Xem thông báo
      </Button>
      <Button variant="ghost" loading={loading} onPress={refresh}>
        Kiểm tra lại trạng thái
      </Button>
      <Button variant="ghost" onPress={() => void signOut()}>
        Đăng xuất
      </Button>
    </Screen>
  );
}
