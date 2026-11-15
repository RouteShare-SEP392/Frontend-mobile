import { Alert, Pressable, Text, View } from 'react-native';
import { Power, PowerOff, Trash2, Users } from 'lucide-react-native';
import { gql } from '@apollo/client';
import { useRouter } from 'expo-router';
import {
  SET_RECURRING_PUBLICATION_MODE,
  type RecurringTemplate,
} from '@/graphql/recurring/recurring-trips';
import { useRecurringAction } from '@/hooks/use-recurring-action';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import { RecurringActionFeedback } from './recurring-action-feedback';
import { colors } from '@/theme/colors';

const ARCHIVE_TEMPLATE = gql`
  mutation ArchiveRecurringTripTemplate($input: ArchiveRecurringTemplateInput!) {
    archiveRecurringTripTemplate(input: $input) {
      id
    }
  }
`;

export function DriverTemplateControls({
  template,
  refresh,
  close,
}: {
  template: RecurringTemplate;
  refresh: () => Promise<unknown>;
  close: () => void;
}) {
  const action = useRecurringAction('publication:' + template.id);
  const archive = useRecurringAction('archive:' + template.id);
  const router = useRouter();
  const automatic = template.publicationMode === 'AUTOMATIC';
  const needsInitialBatch = !automatic && !template.nextCheckAt;
  async function refreshAfter(result: unknown) {
    if (result) await refresh().catch(() => {});
  }
  async function refreshAfterArchive(result: unknown) {
    if (!result) return;
    try {
      await refresh();
      close();
    } catch {
      Alert.alert('Đã xóa mẫu', 'Chưa tải lại được danh sách. Hãy thử tải lại.');
    }
  }
  return (
    <View className="gap-1">
      {template.nextCheckAt && (
        <Text className="text-xs text-muted">
          Lần kiểm tra tiếp theo {formatVietnamTimestamp(template.nextCheckAt)}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        className="min-h-12 flex-row items-center gap-3"
        disabled={action.busy || action.uncertain}
        onPress={() => {
          if (needsInitialBatch) {
            close();
            router.push({ pathname: '/recurring-trips', params: { templateId: template.id } });
            return;
          }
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
          );
        }}
      >
        {automatic ? (
          <PowerOff size={18} color={colors.text} />
        ) : (
          <Power size={18} color={colors.primary} />
        )}
        <Text className="text-ink">
          {needsInitialBatch
            ? 'Xem và đăng đợt đầu'
            : automatic
              ? 'Tắt tự động đăng'
              : 'Bật tự động đăng'}
        </Text>
      </Pressable>
      {needsInitialBatch && (
        <Text className="text-sm text-muted">Cần đăng đợt đầu trước khi bật tự động.</Text>
      )}
      <Pressable
        accessibilityRole="button"
        className="min-h-12 flex-row items-center gap-3"
        onPress={() => {
          close();
          router.push({
            pathname: '/recurring-driver-enrollments',
            params: { templateId: template.id },
          });
        }}
      >
        <Users size={18} color={colors.text} />
        <Text className="text-ink">Quản lý khách định kỳ</Text>
      </Pressable>
      <RecurringActionFeedback
        {...action}
        onRetry={async () => refreshAfter(await action.retry())}
      />
      <Pressable
        accessibilityRole="button"
        className="min-h-12 flex-row items-center gap-3 border-t border-gray-100"
        disabled={archive.busy || archive.uncertain || action.busy || action.uncertain}
        onPress={() =>
          Alert.alert(
            'Xóa mẫu lịch định kỳ?',
            'Mẫu sẽ ngừng đăng chuyến và gửi nhắc. Khách đang theo dõi sẽ được thông báo. Các chuyến và đặt chỗ đã tạo vẫn được giữ.',
            [
              { text: 'Quay lại', style: 'cancel' },
              {
                text: 'Xóa mẫu',
                style: 'destructive',
                onPress: () => {
                  void archive
                    .run(ARCHIVE_TEMPLATE, 'archiveRecurringTripTemplate', {
                      templateId: template.id,
                      expectedVersion: template.version,
                    })
                    .then(refreshAfterArchive);
                },
              },
            ],
          )
        }
      >
        <Trash2 size={18} color={colors.dangerStrong} />
        <Text className="font-semibold text-red-700">Xóa mẫu</Text>
      </Pressable>
      <RecurringActionFeedback
        {...archive}
        onRetry={async () => refreshAfterArchive(await archive.retry())}
      />
    </View>
  );
}
