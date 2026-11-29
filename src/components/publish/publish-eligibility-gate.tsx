import { Text, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { LoadingState } from '@/components/ui/states';

interface Props {
  checking: boolean;
  retrySeconds?: number;
  onRetry: () => void;
}

export function PublishEligibilityGate({ checking, retrySeconds = 0, onRetry }: Props) {
  if (checking) {
    return (
      <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'left', 'right']}>
        <View className="bg-surface rounded-b-2xl px-4 py-4">
          <Text accessibilityRole="header" className="text-xl font-bold text-ink">
            Đăng chuyến đi
          </Text>
          <Text className="text-xs text-muted mt-1">Chuẩn bị thông tin chuyến đi</Text>
        </View>
        <LoadingState message="Đang kiểm tra hồ sơ và quyền đăng chuyến…" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-canvas px-5 justify-center">
      <View className="bg-surface rounded-3xl p-6 border border-warning/40 items-center">
        <UberTileIcon name="shield" size={48} />
        <Text accessibilityRole="header" className="text-xl font-bold text-ink text-center mt-4">
          Chưa thể kiểm tra quyền đăng chuyến
        </Text>
        {!checking && (
          <Text accessibilityRole="alert" className="text-sm text-muted text-center mt-3 leading-6">
            Không thể tải trạng thái tài xế. Vui lòng kiểm tra kết nối rồi thử lại.
          </Text>
        )}
        {!checking && (
          <Pressable
            onPress={onRetry}
            disabled={retrySeconds > 0}
            accessibilityState={{ disabled: retrySeconds > 0 }}
            accessibilityRole="button"
            accessibilityLabel="Kiểm tra lại quyền đăng chuyến"
            className={`min-h-[48px] w-full bg-primary rounded-2xl px-5 py-4 mt-5 items-center ${retrySeconds > 0 ? 'opacity-50' : ''}`}
          >
            <Text className="text-on-primary font-semibold">
              {retrySeconds > 0 ? `Thử lại sau ${retrySeconds} giây` : 'Thử lại'}
            </Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}
