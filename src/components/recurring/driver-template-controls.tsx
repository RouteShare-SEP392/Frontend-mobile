import { Alert, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  SET_RECURRING_PUBLICATION_MODE,
  type RecurringTemplate,
} from '@/graphql/recurring/recurring-trips';
import { useRecurringAction } from '@/hooks/use-recurring-action';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import { RecurringActionFeedback } from './recurring-action-feedback';

export function DriverTemplateControls({
  template,
  refresh,
}: {
  template: RecurringTemplate;
  refresh: () => Promise<unknown>;
}) {
  const action = useRecurringAction('publication:' + template.id);
  const router = useRouter();
  const automatic = template.publicationMode === 'AUTOMATIC';
  async function refreshAfter(result: unknown) {
    if (result) await refresh().catch(() => {});
  }
  return (
    <View className="bg-white rounded-xl p-4 gap-2">
      <Text className="font-bold">{automatic ? 'Tự động đăng' : 'Nhắc đăng lịch'}</Text>
      {template.nextCheckAt && (
        <Text>Lần kiểm tra tiếp theo {formatVietnamTimestamp(template.nextCheckAt)}</Text>
      )}
      <Pressable
        accessibilityRole="button"
        className="min-h-11 justify-center"
        disabled={action.busy || action.uncertain || (!automatic && !template.nextCheckAt)}
        onPress={() =>
          Alert.alert(
            automatic ? 'Tắt tự động đăng' : 'Bật tự động đăng',
            automatic
              ? 'Các chuyến và đặt chỗ đã đăng vẫn được giữ.'
              : 'Cho phép đăng các ngày còn thiếu trong 7 ngày tới từ mẫu này. Cả đợt sẽ dừng nếu có ngày xung đột.',
            [
              { text: 'Quay lại', style: 'cancel' },
              {
                text: 'Xác nhận',
                onPress: () =>
                  void action
                    .run(SET_RECURRING_PUBLICATION_MODE, 'setRecurringPublicationMode', {
                      templateId: template.id,
                      expectedVersion: template.version,
                      mode: automatic ? 'REMINDER_ONLY' : 'AUTOMATIC',
                    })
                    .then(refreshAfter),
              },
            ],
          )
        }
      >
        <Text className="text-brand-700">
          {automatic ? 'Tắt tự động đăng' : 'Bật tự động đăng'}
        </Text>
      </Pressable>
      {!template.nextCheckAt && !automatic && (
        <Text>Xem và xác nhận đăng đợt đầu trước khi bật tự động.</Text>
      )}
      <Pressable
        accessibilityRole="button"
        className="min-h-11 justify-center"
        onPress={() =>
          router.push({
            pathname: '/recurring-driver-enrollments',
            params: { templateId: template.id },
          })
        }
      >
        <Text className="text-brand-700">Quản lý khách định kỳ</Text>
      </Pressable>
      <RecurringActionFeedback
        {...action}
        onRetry={async () => refreshAfter(await action.retry())}
      />
    </View>
  );
}
