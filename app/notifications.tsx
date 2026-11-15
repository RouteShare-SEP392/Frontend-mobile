import { ActivityIndicator, Pressable, SectionList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { ScreenHeader } from '@/components/ui/screen-header';
import { LoadingState } from '@/components/ui/states';
import { useNotificationInbox } from '@/hooks/use-notification-inbox';
import { notificationSections } from '@/lib/notification-inbox';
import { NotificationCard } from '@/components/notifications/notification-card';
import { NotificationDetail } from '@/components/notifications/notification-detail';
import { colors } from '@/theme/colors';

export default function NotificationsScreen() {
  const inbox = useNotificationInbox();
  const sections = notificationSections(inbox.page?.items ?? []);
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader title="Thông báo" subtitle="Cập nhật chuyến đi và đặt chỗ" />
      {inbox.error && (
        <Pressable
          onPress={() => void inbox.refresh()}
          accessibilityRole="button"
          className="min-h-11 mx-4 mt-3 p-3 rounded-xl bg-danger-soft"
        >
          <Text className="text-danger">Không tải được thông báo. Chạm để thử lại.</Text>
        </Pressable>
      )}
      {inbox.initialLoading && <LoadingState />}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled
        refreshing={inbox.refreshing}
        onRefresh={() => void inbox.refresh()}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, flexGrow: 1 }}
        renderSectionHeader={({ section }) => (
          <View className="flex-row items-center gap-3 bg-canvas py-4">
            <Text className="text-sm font-bold text-ink">{section.title}</Text>
            <View className="h-px flex-1 bg-border" />
          </View>
        )}
        renderItem={({ item }) => <NotificationCard item={item} onOpen={inbox.open} />}
        ListEmptyComponent={
          !inbox.initialLoading && !inbox.error ? (
            <View className="flex-1 items-center justify-center py-16 gap-3">
              <UberTileIcon name="bell" size={56} />
              <Text className="font-semibold text-ink">Chưa có thông báo</Text>
              <Text className="text-muted text-center">
                Các cập nhật chuyến đi sẽ xuất hiện tại đây.
              </Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          inbox.page?.hasNextPage ? (
            <View className="py-2">
              <Pressable
                onPress={() => void inbox.loadMore()}
                disabled={inbox.loadingMore || inbox.refreshing}
                accessibilityRole="button"
                className="min-h-12 rounded-xl border border-border bg-surface items-center justify-center p-3"
              >
                {inbox.loadingMore ? (
                  <ActivityIndicator color={colors.primary} />
                ) : (
                  <Text
                    className={
                      inbox.moreError ? 'text-danger text-center' : 'text-primary font-semibold'
                    }
                  >
                    {inbox.moreError ?? 'Xem thêm thông báo'}
                  </Text>
                )}
              </Pressable>
            </View>
          ) : null
        }
      />
      <NotificationDetail
        item={inbox.selected}
        openedAt={inbox.openedAt}
        onClose={inbox.close}
        onOpenSubject={inbox.openSubject}
        readError={inbox.readError}
        onRetryRead={inbox.retryRead}
      />
    </SafeAreaView>
  );
}
