import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ShieldAlert } from 'lucide-react-native';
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
        <View className="bg-white rounded-b-2xl px-4 py-4">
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
              <View key={item} className="bg-white rounded-2xl p-5 border border-gray-100 gap-3">
                <View className="flex-row items-center gap-3">
                  <View className="h-11 w-11 rounded-xl bg-brand-50" />
                  <View className="flex-1 gap-2">
                    <View className="h-3 w-2/3 rounded-full bg-gray-100" />
                    <View className="h-3 w-1/3 rounded-full bg-gray-100" />
                  </View>
                </View>
                <View className="h-3 w-5/6 rounded-full bg-gray-100" />
              </View>
            ))}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50 px-5 justify-center">
      <View className="bg-white rounded-3xl p-6 border border-amber-200 items-center">
        <ShieldAlert size={40} color={colors.warning} />
        <Text
          accessibilityRole="header"
          className="text-xl font-bold text-gray-900 text-center mt-4"
        >
          Chưa thể kiểm tra quyền đăng chuyến
        </Text>
        {!checking && (
          <Text
            accessibilityRole="alert"
            className="text-sm text-gray-600 text-center mt-3 leading-6"
          >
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
            className={`min-h-[48px] w-full bg-brand-700 rounded-2xl px-5 py-4 mt-5 items-center ${retrySeconds > 0 ? 'opacity-50' : ''}`}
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
