import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/auth.context';
import { EnrollmentStatusBadge } from '@/components/recurring/enrollment-status-badge';
import { ActivityIndicator, Alert, FlatList, Pressable, Text, View } from 'react-native';
import { ChevronRight, Ellipsis } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { useRouter } from 'expo-router';
import { LoadingState } from '@/components/ui/states';

import { MY_RECURRING_ENROLLMENTS } from '@/graphql/recurring/recurring-enrollments';
import { useRecurringPageQuery } from '@/hooks/use-recurring-page-query';
import { useRecurringRefresh } from '@/hooks/use-recurring-refresh';
import type { RecurringEnrollment } from '@/types/recurring-enrollment';
import { recurringWeekdays } from '@/lib/recurring-enrollment-labels';
export function PassengerRecurringList() {
  const { user } = useAuth();
  return user ? <PassengerRecurringItems key={user.id} userId={user.id} /> : null;
}

function PassengerRecurringItems({ userId }: { userId: string }) {
  const storageKey = 'recurring.hidden-stopped.' + userId;
  const [hidden, setHidden] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let current = true;
    void SecureStore.getItemAsync(storageKey)
      .then((value) => {
        const ids: unknown = value ? JSON.parse(value) : [];
        if (current)
          setHidden(Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : []);
      })
      .catch(() => {
        if (current) setHidden([]);
      });
    return () => {
      current = false;
    };
  }, [storageKey]);

  function showMenu(item: RecurringEnrollment) {
    if (item.status !== 'STOPPED' || !hidden || saving) return;
    Alert.alert('Đăng ký đã dừng', undefined, [
      { text: 'Đóng', style: 'cancel' },
      {
        text: 'Xóa khỏi danh sách',
        style: 'destructive',
        onPress: async () => {
          const next = [...hidden, item.id];
          setSaving(true);
          try {
            await SecureStore.setItemAsync(storageKey, JSON.stringify(next));
            setHidden(next);
          } catch {
            Alert.alert('Không xóa được mục này', 'Vui lòng thử lại.');
          } finally {
            setSaving(false);
          }
        },
      },
    ]);
  }

  const query = useRecurringPageQuery<RecurringEnrollment>(
      MY_RECURRING_ENROLLMENTS,
      'myRecurringEnrollments',
      {},
    ),
    router = useRouter();
  useRecurringRefresh(() => query.refetch());
  return (
    <FlatList
      data={
        hidden
          ? (query.page?.items ?? []).filter(
              (item) => item.status !== 'STOPPED' || !hidden.includes(item.id),
            )
          : []
      }
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ padding: 20, gap: 12 }}
      refreshing={query.loading}
      onRefresh={() => void query.refetch().catch(() => {})}
      ListEmptyComponent={
        query.loading || !hidden ? (
          <ActivityIndicator />
        ) : (
          <Text className="text-muted">
            {query.error
              ? 'Không tải được đăng ký. Kéo xuống để thử lại.'
              : 'Chưa có đăng ký định kỳ. Tìm chuyến có nhãn “Định kỳ” để đăng ký.'}
          </Text>
        )
      }
      renderItem={({ item }) => (
        <View className="relative rounded-2xl bg-surface">
          <Pressable
            accessibilityRole="button"
            className="min-h-11 gap-2 p-4 pr-14"
            onPress={() =>
              router.push({ pathname: '/recurring-enrollment', params: { enrollmentId: item.id } })
            }
          >
            <Text className="font-bold text-ink" numberOfLines={2}>
              {item.scope.pickupLabel} → {item.scope.dropoffLabel}
            </Text>
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                right: 8,
                justifyContent: 'center',
              }}
            >
              <ChevronRight size={18} color={colors.primary} />
            </View>
            <View className="flex-row flex-wrap items-center gap-2">
              <EnrollmentStatusBadge enrollment={item} />
              <Text className="text-xs text-muted">
                {item.mode === 'AUTO_BOOK' ? 'Tự động đặt chỗ' : 'Nhắc tôi xác nhận'}
              </Text>
            </View>
            <Text className="text-xs text-muted">
              {item.scope.weekdays.map((day) => recurringWeekdays[day]).join('  ')} ·{' '}
              {item.scope.seatsBooked} chỗ
            </Text>
          </Pressable>
          {item.status === 'STOPPED' && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tùy chọn đăng ký đã dừng"
              disabled={saving}
              className="absolute right-1 top-0 h-10 w-11 items-center justify-center"
              onPress={() => showMenu(item)}
            >
              <Ellipsis size={20} color={colors.primary} />
            </Pressable>
          )}
        </View>
      )}
      ListFooterComponent={
        <View>
          {query.moreError && <Text className="text-danger">{query.moreError}</Text>}
          {query.page?.hasNextPage && (
            <Pressable
              accessibilityRole="button"
              disabled={query.loadingMore}
              className="min-h-11 p-3"
              onPress={() => void query.loadMore()}
            >
              <Text className="text-primary font-semibold">Tải thêm đăng ký</Text>
            </Pressable>
          )}
        </View>
      }
    />
  );
}
