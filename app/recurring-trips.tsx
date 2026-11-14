import {
  Modal,
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
  BackHandler,
  StyleSheet,
} from 'react-native';
import {
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Clock,
  Coffee,
  Users,
  Ellipsis,
  Pencil,
  Plus,
  X,
} from 'lucide-react-native';
import { DriverEnrollmentList } from '@/components/recurring/driver-enrollment-list';
import { RouteConnector } from '@/components/recurring/route-connector';
import { RecurringScheduleEditor } from '@/components/publish/recurring-schedule-editor';
import React, { useCallback, useRef, useState } from 'react';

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
const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
export default function RecurringTripsScreen() {
  const { templateId } = useLocalSearchParams<{ templateId?: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<'driver' | 'passenger' | null>(null);
  if (!user)
    return (
      <RecurringPage title="Chuyến định kỳ">
        <Text>Đăng nhập để xem lịch.</Text>
      </RecurringPage>
    );
  if (templateId) return <BatchScreen key={user.id + ':' + templateId} templateId={templateId} />;
  const selected = mode ?? (user.isDriverApproved ? 'driver' : 'passenger');
  return (
    <RecurringPage title="Chuyến định kỳ">
      <View accessibilityRole="tablist" className="mx-5 mb-2 flex-row rounded-xl bg-gray-100 p-1">
        {(['driver', 'passenger'] as const).map((tab) => (
          <Pressable
            key={tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: selected === tab }}
            onPress={() => setMode(tab)}
            className={`min-h-11 flex-1 items-center justify-center rounded-lg ${selected === tab ? 'bg-white' : ''}`}
          >
            <Text className={selected === tab ? 'font-bold text-brand-700' : 'text-muted'}>
              {tab === 'driver' ? 'Lịch tôi đăng' : 'Đăng ký của tôi'}
            </Text>
          </Pressable>
        ))}
      </View>
      {selected === 'driver' ? (
        <TemplateList key={user.id} />
      ) : (
        <>
          <PassengerRecurringList key={user.id} />
          <Pressable
            accessibilityRole="button"
            className="mx-5 min-h-11 justify-center"
            onPress={() => router.push('/fixed-schedules')}
          >
            <Text className="text-sm text-brand-700">Mẫu tìm chuyến của tôi</Text>
          </Pressable>
        </>
      )}
    </RecurringPage>
  );
}
function estimatedArrival(template: RecurringTemplate) {
  const duration = template.estimatedDurationMinutes;
  if (duration == null || !Number.isFinite(duration) || duration <= 0) return null;
  const [hours, minutes] = template.localTime.split(':').map(Number);
  const arrival = hours * 60 + minutes + Math.round(duration);
  if (!Number.isFinite(arrival)) return null;
  const time = [Math.floor(arrival / 60) % 24, arrival % 60]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');
  const daysLater = Math.floor(arrival / 1440);
  return daysLater ? `${time} (+${daysLater} ngày)` : time;
}

function TemplateList() {
  const [approvedId, setApprovedId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<RecurringTemplate | null>(null);
  const router = useRouter();
  const { data, loading, error, refetch } = useQuery<{
    myRecurringTripTemplates: RecurringTemplate[];
  }>(RECURRING_TEMPLATES, { fetchPolicy: 'cache-and-network' });
  const selectedTemplate = data?.myRecurringTripTemplates.find(
    (template) => template.id === expandedId,
  );
  const focusedOnce = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (!expandedId) return;
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        setExpandedId(null);
        return true;
      });
      return () => subscription.remove();
    }, [expandedId]),
  );
  useFocusEffect(
    useCallback(() => {
      if (focusedOnce.current) void refetch().catch(() => {});
      focusedOnce.current = true;
    }, [refetch]),
  );
  return (
    <>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/(tabs)/publish', params: { recurring: '1' } })}
          className="min-h-12 flex-row items-center justify-center gap-2 rounded-xl bg-brand-700 px-4"
        >
          <Plus size={18} color="#fff" />
          <Text className="font-bold text-white">Tạo lịch</Text>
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
          <View key={t.id} className="rounded-2xl border border-gray-100 bg-white p-4">
            <View className="flex-row items-center justify-between gap-2">
              <Text
                className={`rounded-full px-3 py-1 text-xs font-semibold ${t.publicationMode === 'AUTOMATIC' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}`}
              >
                {t.publicationMode === 'AUTOMATIC' ? 'Tự động đăng' : 'Nhắc đăng'}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cài đặt mẫu lịch"
                accessibilityState={{ expanded: expandedId === t.id }}
                className="h-11 w-11 items-center justify-center rounded-xl bg-canvas"
                onPress={() => setExpandedId(expandedId === t.id ? null : t.id)}
              >
                <Ellipsis size={22} color={colors.primary} />
              </Pressable>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Xem đợt tiếp theo: ${t.originName} đến ${t.destinationName}`}
              className="mt-2 min-h-11 flex-row items-center gap-2"
              onPress={() =>
                router.push({ pathname: '/recurring-trips', params: { templateId: t.id } })
              }
            >
              <View className="flex-1 gap-3">
                <View>
                  {[
                    { label: 'Xuất phát', name: t.originName, time: t.localTime },
                    ...(t.restStopNames ?? []).map((name) => ({
                      label: 'Điểm nghỉ',
                      name,
                      time: null,
                    })),
                    { label: 'Điểm đến', name: t.destinationName, time: estimatedArrival(t) },
                  ].map(({ label, name, time }, index) => (
                    <View key={index} className="flex-row items-start gap-2">
                      <View className="w-14">
                        {time && (
                          <>
                            <Text className="font-bold text-ink">{time}</Text>
                            {label === 'Điểm đến' && (
                              <Text className="text-xs text-muted">Dự kiến</Text>
                            )}
                          </>
                        )}
                      </View>
                      <RouteConnector
                        continues={label !== 'Điểm đến'}
                        fullRoute
                        rest={label === 'Điểm nghỉ'}
                      />
                      <View className={label !== 'Điểm đến' ? 'flex-1 pb-3' : 'flex-1'}>
                        {label === 'Điểm nghỉ' ? (
                          <View className="flex-row items-center gap-1.5 rounded-lg bg-amber-50 px-2 py-1">
                            <Coffee size={12} color="#b45309" />
                            <Text className="flex-1 text-xs font-semibold text-amber-900">
                              {name}
                            </Text>
                          </View>
                        ) : (
                          <>
                            <Text className="text-xs text-muted">{label}</Text>
                            <Text className="font-semibold text-ink">{name}</Text>
                          </>
                        )}
                      </View>
                    </View>
                  ))}
                </View>
                <View className="flex-row flex-wrap gap-2">
                  {t.weekdays.map((day) => (
                    <Text
                      key={day}
                      className="rounded-full bg-indigo-50 px-3 py-1 font-semibold text-indigo-700"
                    >
                      {days[day]}
                    </Text>
                  ))}
                </View>
              </View>
              <ChevronRight size={18} color={colors.primary} />
            </Pressable>
            <View className="mt-3 flex-row items-center gap-2 border-t border-gray-100 pt-2">
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: approvedId === t.id }}
                className="min-h-11 flex-1 flex-row items-center gap-2"
                onPress={() => setApprovedId(approvedId === t.id ? null : t.id)}
              >
                {t.approvedEnrollmentCount != null && (
                  <Text
                    accessibilityLabel={`${t.approvedEnrollmentCount} khách đã duyệt`}
                    className="font-bold text-brand-700"
                  >
                    {t.approvedEnrollmentCount}
                  </Text>
                )}
                <Users size={17} color={colors.primary} />
                <Text className="flex-1 font-semibold text-brand-700">Khách định kỳ</Text>
                {approvedId === t.id ? (
                  <ChevronUp size={16} color={colors.primary} />
                ) : (
                  <ChevronDown size={16} color={colors.primary} />
                )}
              </Pressable>
              {t.pendingEnrollmentCount != null && (
                <Pressable
                  accessibilityRole="button"
                  disabled={!t.pendingEnrollmentCount}
                  className="min-h-11 justify-center"
                  onPress={() => {
                    setApprovedId(null);
                    setPendingId(t.id);
                  }}
                >
                  <Text
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${t.pendingEnrollmentCount ? 'bg-amber-100 text-amber-900' : 'text-muted'}`}
                  >
                    {t.pendingEnrollmentCount} chờ duyệt
                  </Text>
                </Pressable>
              )}
            </View>
            {approvedId === t.id && (
              <DriverEnrollmentList
                templateId={t.id}
                filter="APPROVED"
                onChanged={() => void refetch().catch(() => {})}
              />
            )}
          </View>
        ))}
      </ScrollView>
      {pendingId && (
        <Modal transparent animationType="slide" onRequestClose={() => setPendingId(null)}>
          <View className="flex-1 justify-end bg-black/40">
            <SafeAreaView
              edges={['bottom']}
              accessibilityViewIsModal
              className="h-[80%] rounded-t-3xl bg-white"
            >
              <View className="flex-row items-center justify-between px-5 pt-2">
                <Text className="text-lg font-bold text-ink">Yêu cầu chờ duyệt</Text>
                <Pressable
                  accessibilityLabel="Đóng"
                  accessibilityRole="button"
                  className="h-11 w-11 items-center justify-center"
                  onPress={() => setPendingId(null)}
                >
                  <X size={20} color={colors.primary} />
                </Pressable>
              </View>
              <DriverEnrollmentList
                templateId={pendingId}
                filter="PENDING_APPROVAL"
                onChanged={() => void refetch().catch(() => {})}
              />
            </SafeAreaView>
          </View>
        </Modal>
      )}
      {selectedTemplate && (
        <View style={StyleSheet.absoluteFill} className="z-10 justify-end bg-black/40">
          <Pressable
            accessibilityLabel="Đóng menu"
            className="flex-1"
            onPress={() => setExpandedId(null)}
          />
          <SafeAreaView
            edges={['bottom']}
            accessibilityViewIsModal
            className="max-h-[85%] rounded-t-3xl bg-white px-5"
          >
            <ScrollView>
              <View className="flex-row items-center justify-between">
                <Text className="text-lg font-bold text-ink">Cài đặt mẫu lịch</Text>
                <Pressable
                  accessibilityLabel="Đóng"
                  accessibilityRole="button"
                  onPress={() => setExpandedId(null)}
                  className="h-11 w-11 items-center justify-center"
                >
                  <X size={20} color="#334155" />
                </Pressable>
              </View>
              <Pressable
                accessibilityRole="button"
                className="min-h-12 flex-row items-center gap-3"
                onPress={() => {
                  setExpandedId(null);
                  setEditing(selectedTemplate);
                }}
              >
                <Clock size={18} color="#334155" />
                <Text className="text-ink">Chỉnh thứ và giờ</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                className="min-h-12 flex-row items-center gap-3"
                onPress={() => {
                  setExpandedId(null);
                  router.push({
                    pathname: '/(tabs)/publish',
                    params: { recurringTemplateId: selectedTemplate.id },
                  });
                }}
              >
                <Pencil size={18} color="#334155" />
                <Text className="text-ink">Sửa mẫu cho các đợt sau</Text>
              </Pressable>
              <DriverTemplateControls
                key={selectedTemplate.id}
                template={selectedTemplate}
                refresh={refetch}
                close={() => setExpandedId(null)}
              />
            </ScrollView>
          </SafeAreaView>
        </View>
      )}
      {editing && (
        <RecurringScheduleEditor
          key={`${editing.id}-${editing.version}`}
          template={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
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
    <SafeAreaView className="flex-1 bg-canvas">
      <View className="px-5 py-3">
        <Pressable
          accessibilityLabel="Quay lại"
          accessibilityRole="button"
          onPress={() => router.back()}
          className="h-11 w-11 items-center justify-center rounded-xl bg-brand-50 self-start"
        >
          <ChevronLeft size={24} color="#16634b" />
        </Pressable>
        <Text className="font-bold text-xl">
          {posted ? 'Đã đăng lịch chuyến' : 'Xác nhận lịch định kỳ'}
        </Text>
      </View>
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
            <View className="flex-row items-center gap-2">
              <Clock size={16} color={colors.primary} />
              <Text className="font-semibold text-brand-700">
                {batch.preview.template.localTime}
              </Text>
            </View>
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
                {dateLabel(row.localDate)}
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
      </ScrollView>
      {!posted && (batch.preview || batch.uncertain) && (
        <View className="border-t border-gray-100 bg-white px-5 py-3">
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
        </View>
      )}
    </SafeAreaView>
  );
}
