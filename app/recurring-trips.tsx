import { RecurringScheduleEditor } from '@/components/publish/recurring-schedule-editor';
import React, { useCallback, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { RECURRING_TEMPLATES, type RecurringTemplate } from '@/graphql/recurring/recurring-trips';
import { useRecurringTrips } from '@/hooks/use-recurring-trips';
import { colors } from '@/theme/colors';
import { useAuth } from '@/context/auth.context';
import { RecurringPage } from '@/components/recurring/recurring-page';
import { PassengerRecurringList } from '@/components/recurring/passenger-recurring-list';
import { DriverTemplateControls } from '@/components/recurring/driver-template-controls';
import { ScreenHeader } from '@/components/ui/screen-header';

const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
type RecurringMode = 'driver' | 'passenger';

function ModeTabs({
  active,
  onSelect,
}: {
  active: RecurringMode;
  onSelect: (mode: RecurringMode) => void;
}) {
  const tabs: { key: RecurringMode; label: string }[] = [
    { key: 'driver', label: 'Lịch tôi đăng' },
    { key: 'passenger', label: 'Đăng ký của tôi' },
  ];
  return (
    <View className="flex-row mx-5 mt-3 p-1 rounded-xl bg-gray-200/70">
      {tabs.map((tab) => {
        const selected = active === tab.key;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onSelect(tab.key)}
            className={`flex-1 min-h-11 rounded-lg items-center justify-center ${
              selected ? 'bg-brand-700' : ''
            }`}
          >
            <Text className={`text-sm font-semibold ${selected ? 'text-white' : 'text-ink'}`}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function RecurringTripsScreen() {
  const { templateId } = useLocalSearchParams<{ templateId?: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<RecurringMode | null>(null);
  if (!user)
    return (
      <RecurringPage title="Chuyến định kỳ">
        <Text className="p-5 text-muted">Đăng nhập để xem lịch.</Text>
      </RecurringPage>
    );
  if (templateId) return <BatchScreen key={user.id + ':' + templateId} templateId={templateId} />;
  const currentMode: RecurringMode = mode ?? (user.isDriverApproved ? 'driver' : 'passenger');
  if (currentMode === 'driver') return <TemplateList key={user.id} onSelectMode={setMode} />;
  return (
    <RecurringPage title="Chuyến định kỳ">
      <ModeTabs active="passenger" onSelect={setMode} />
      <Pressable
        accessibilityRole="button"
        className="mx-5 mt-3 min-h-11 px-4 rounded-xl bg-white border border-gray-100 flex-row items-center justify-between"
        onPress={() => router.push('/fixed-schedules')}
      >
        <Text className="text-sm font-semibold text-ink">Mẫu tìm chuyến của tôi</Text>
        <Text className="text-xs font-semibold text-brand-700">Mở →</Text>
      </Pressable>
      <PassengerRecurringList key={user.id} />
    </RecurringPage>
  );
}

function TemplateList({ onSelectMode }: { onSelectMode: (mode: RecurringMode) => void }) {
  const [editing, setEditing] = useState<RecurringTemplate | null>(null);
  const router = useRouter();
  const { data, loading, error, refetch } = useQuery<{
    myRecurringTripTemplates: RecurringTemplate[];
  }>(RECURRING_TEMPLATES, { fetchPolicy: 'cache-and-network' });
  const focusedOnce = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (focusedOnce.current) void refetch().catch(() => {});
      focusedOnce.current = true;
    }, [refetch]),
  );
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader title="Chuyến định kỳ" />
      <ModeTabs active="driver" onSelect={onSelectMode} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <Text className="text-muted text-sm">
          Lưu tuyến thường đi. Mỗi đợt mới dùng lại mẫu; bạn xem và xác nhận trước khi đăng.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/(tabs)/publish', params: { recurring: '1' } })}
          className="bg-brand-700 p-4 rounded-2xl items-center"
        >
          <Text className="text-white font-bold">Tạo lịch định kỳ</Text>
        </Pressable>
        {loading && <ActivityIndicator color={colors.primary} />}
        {error && (
          <Pressable accessibilityRole="button" onPress={() => void refetch()} className="p-4">
            <Text className="text-red-600">Không tải được lịch. Chạm để thử lại.</Text>
          </Pressable>
        )}
        {!loading && !error && !data?.myRecurringTripTemplates.length && (
          <Text className="text-muted">Chưa có lịch định kỳ.</Text>
        )}
        {data?.myRecurringTripTemplates.map((t) => (
          <View key={t.id} className="bg-white border border-gray-100 rounded-2xl p-4 gap-3">
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                router.push({ pathname: '/recurring-trips', params: { templateId: t.id } })
              }
              className="gap-1.5"
            >
              <Text className="font-bold text-base text-ink">
                {t.localTime} · {t.weekdays.map((d) => days[d]).join(', ')}
              </Text>
              <Text className="text-sm text-ink">
                {t.originName} → {t.destinationName}
              </Text>
              <Text className="text-brand-700 font-semibold text-sm mt-1">Xem đợt tiếp theo →</Text>
            </Pressable>
            <View className="flex-row flex-wrap gap-3 pt-2 border-t border-gray-100">
              <Pressable
                accessibilityRole="button"
                onPress={() => setEditing(t)}
                className="min-h-11 justify-center pr-2"
              >
                <Text className="text-brand-700 font-medium text-xs">Chỉnh thứ & giờ của mẫu</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                className="min-h-11 justify-center"
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/publish',
                    params: { recurringTemplateId: t.id },
                  })
                }
              >
                <Text className="text-brand-700 font-medium text-xs">Sửa mẫu cho các đợt sau</Text>
              </Pressable>
            </View>
            <View className="border-t border-gray-100 pt-1">
              <DriverTemplateControls template={t} refresh={refetch} />
            </View>
          </View>
        ))}
      </ScrollView>
      {editing && (
        <RecurringScheduleEditor
          key={`${editing.id}-${editing.version}`}
          template={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </SafeAreaView>
  );
}

function BatchScreen({ templateId }: { templateId: string }) {
  const router = useRouter();
  const batch = useRecurringTrips(templateId);
  const posted = batch.result?.state === 'PUBLISHED';
  const dateLabel = (date: string) =>
    new Date(`${date}T12:00:00+07:00`).toLocaleDateString('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
    });
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader title={posted ? 'Đã đăng lịch chuyến' : 'Xác nhận lịch định kỳ'} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }}>
        {batch.loading && <ActivityIndicator color={colors.primary} />}
        {batch.loadError && (
          <Pressable
            accessibilityRole="button"
            className="p-4"
            onPress={() => void batch.refresh()}
          >
            <Text className="text-red-600">Không tải được lịch. Chạm để thử lại.</Text>
          </Pressable>
        )}
        {batch.preview && (
          <>
            <Text className="text-muted">
              {dateLabel(batch.preview.windowStart)} – {dateLabel(batch.preview.windowEnd)}
            </Text>
            <Text className="font-semibold">
              {batch.preview.template.originName} → {batch.preview.template.destinationName}
            </Text>
            <Text className="text-muted">
              Chọn các ngày muốn đăng. Bỏ một ngày không thay đổi lịch lặp lại.
            </Text>
          </>
        )}
        {(posted ? batch.result?.outcomes : batch.preview?.dates)?.map((row) => {
          const enabled = row.state === 'ELIGIBLE' && !posted;
          const checked = batch.dates.includes(row.localDate);
          return (
            <Pressable
              key={row.localDate}
              accessibilityRole={enabled ? 'checkbox' : 'button'}
              accessibilityState={{
                checked: enabled ? checked : undefined,
                disabled: !enabled && !row.tripId,
              }}
              disabled={batch.loading || (!enabled && !row.tripId)}
              onPress={() =>
                enabled
                  ? batch.toggle(row.localDate)
                  : row.tripId &&
                    router.push({ pathname: '/published-trip-detail', params: { id: row.tripId } })
              }
              className="bg-white rounded-2xl p-4 border border-gray-100 gap-2"
            >
              <Text className="font-bold">
                {enabled ? (checked ? '✓  ' : '○  ') : ''}
                {dateLabel(row.localDate)} · {batch.preview?.template.localTime}
              </Text>
              <Text className={row.state === 'BLOCKED' ? 'text-amber-700' : 'text-muted'}>
                {row.state === 'PUBLISHED'
                  ? 'Đã đăng · Xem chuyến →'
                  : row.state === 'EXISTING'
                    ? 'Đã có chuyến · Xem →'
                    : row.state === 'OMITTED'
                      ? 'Không đăng ngày này'
                      : (row.reason ?? 'Có thể đăng')}
              </Text>
            </Pressable>
          );
        })}
        {batch.result?.state === 'BLOCKED' && (
          <View className="bg-amber-50 rounded-xl p-4 gap-2">
            <Text className="text-amber-800 font-bold">Chưa đăng chuyến nào</Text>
            {batch.result.outcomes
              .filter((row) => row.state === 'BLOCKED' || row.state === 'EXISTING')
              .map((row) => (
                <Text key={row.localDate} className="text-amber-800">
                  {dateLabel(row.localDate)}: {row.reason}
                </Text>
              ))}
          </View>
        )}
        {batch.error && <Text className="text-red-600">{batch.error}</Text>}
        {!posted &&
          !batch.uncertain &&
          batch.preview?.dates.some((row) => row.state === 'BLOCKED') && (
            <Pressable
              accessibilityRole="button"
              className="p-3"
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/publish',
                  params: { recurringTemplateId: templateId },
                })
              }
            >
              <Text className="text-brand-700">Chỉnh mẫu lịch</Text>
            </Pressable>
          )}
        {!posted && (
          <>
            <Text className="text-muted">
              Chỉ đăng khi tất cả ngày đã chọn hợp lệ. Chế độ tự động được quản lý trong mẫu lịch.
            </Text>
            <Pressable
              accessibilityRole="button"
              disabled={
                batch.loading ||
                (!batch.uncertain && (Boolean(batch.loadError) || !batch.dates.length))
              }
              onPress={() => void batch.confirm()}
              className="bg-brand-700 rounded-2xl p-4 items-center"
              style={{ opacity: batch.loading || !batch.dates.length ? 0.5 : 1 }}
            >
              <Text className="text-white font-bold">
                {batch.uncertain
                  ? 'Thử lại xác nhận đăng'
                  : `Xác nhận đăng ${batch.dates.length} chuyến`}
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
