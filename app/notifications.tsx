import { ActivityIndicator, Pressable, SectionList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bell, ChevronLeft } from 'lucide-react-native';
import { useNotificationInbox } from '@/hooks/use-notification-inbox';
import { notificationSections } from '@/lib/notification-inbox';
import { NotificationCard } from '@/components/notifications/notification-card';
import { NotificationDetail } from '@/components/notifications/notification-detail';

export default function NotificationsScreen() {
  const router = useRouter();
  const inbox = useNotificationInbox();
  const sections = notificationSections(inbox.page?.items ?? []);
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-row items-center gap-2">
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          className="w-11 h-11 items-center justify-center"
        >
          <ChevronLeft size={24} color="#1E614D" />
        </Pressable>
        <View>
          <Text className="text-lg font-bold text-ink">Thông báo</Text>
          <Text className="text-xs text-muted mt-0.5">Cập nhật chuyến đi và đặt chỗ</Text>
        </View>
      </View>
      {inbox.error && (
        <Pressable
          onPress={() => void inbox.refresh()}
          accessibilityRole="button"
          className="min-h-11 mx-4 mt-3 p-3 rounded-xl bg-red-50"
        >
          <Text className="text-red-700">Không tải được thông báo. Chạm để thử lại.</Text>
        </Pressable>
      )}
      {inbox.initialLoading && <ActivityIndicator className="mt-6" color="#1E614D" />}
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
            <View className="h-px flex-1 bg-gray-200" />
          </View>
        )}
        renderItem={({ item }) => <NotificationCard item={item} onOpen={inbox.open} />}
        ListEmptyComponent={
          !inbox.initialLoading && !inbox.error ? (
            <View className="flex-1 items-center justify-center py-16 gap-3">
              <View className="w-16 h-16 rounded-full bg-white items-center justify-center">
                <Bell size={26} color="#86988F" />
              </View>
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
                className="min-h-12 rounded-xl border border-gray-200 bg-white items-center justify-center p-3"
              >
                {inbox.loadingMore ? (
                  <ActivityIndicator color="#1E614D" />
                ) : (
                  <Text
                    className={
                      inbox.moreError ? 'text-red-700 text-center' : 'text-brand-700 font-semibold'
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
        onClose={inbox.close}
        onOpenSubject={inbox.openSubject}
        readError={inbox.readError}
        onRetryRead={inbox.retryRead}
      />
    </SafeAreaView>
  );
}
