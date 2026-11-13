import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { colors } from '@/theme/colors';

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
        <View className="px-4 pt-6" accessibilityState={{ busy: true }}>
          <View
            className="flex-row items-center gap-3 mb-5"
            accessibilityRole="progressbar"
            accessibilityLabel="Đang kiểm tra quyền đăng chuyến"
          >
            <ActivityIndicator size="small" color={colors.primary} />
            <Text className="text-sm text-muted">Đang kiểm tra quyền đăng chuyến…</Text>
          </View>
          <View
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            className="gap-4"
          >
            {[0, 1].map((item) => (
              <View key={item} className="bg-surface rounded-2xl p-5 border border-border gap-3">
                <View className="flex-row items-center gap-3">
                  <View className="h-11 w-11 rounded-xl bg-primary-soft" />
                  <View className="flex-1 gap-2">
                    <View className="h-3 w-2/3 rounded-full bg-surface-muted" />
                    <View className="h-3 w-1/3 rounded-full bg-surface-muted" />
                  </View>
                </View>
                <View className="h-3 w-5/6 rounded-full bg-surface-muted" />
              </View>
            ))}
          </View>
        </View>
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
          <TouchableOpacity
            onPress={onRetry}
            disabled={retrySeconds > 0}
            accessibilityState={{ disabled: retrySeconds > 0 }}
            accessibilityRole="button"
            accessibilityLabel="Kiểm tra lại quyền đăng chuyến"
            className={`min-h-[48px] w-full bg-primary rounded-2xl px-5 py-4 mt-5 items-center ${retrySeconds > 0 ? 'opacity-50' : ''}`}
          >
            <Text className="text-white font-semibold">
              {retrySeconds > 0 ? `Thử lại sau ${retrySeconds} giây` : 'Thử lại'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}
