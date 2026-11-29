import { formatVietnamDisplayDate } from '@/lib/trip-calendar';
import { stopArea } from '@/lib/stop-label';
import { RecurringWeekdayChips } from '@/components/recurring/recurring-weekday-chips';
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
import { Icon } from '@/components/ui/icon';
import { ScreenHeader } from '@/components/ui/screen-header';
import { CircleAlert, CircleCheck } from '@/components/ui/solid-icons';
import { DriverEnrollmentList } from '@/components/recurring/driver-enrollment-list';
import { RouteConnector } from '@/components/recurring/route-connector';
import { RecurringScheduleEditor } from '@/components/publish/recurring-schedule-editor';
import React, { useCallback, useState } from 'react';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { EmptyState } from '@/components/ui/primitives';
import { type RecurringTemplate } from '@/graphql/recurring/recurring-trips';
import { useRecurringTemplates } from '@/hooks/use-recurring-templates';
import { useRecurringTrips } from '@/hooks/use-recurring-trips';

import { colors } from '@/theme/colors';
import { useAuth } from '@/context/auth.context';
import { RecurringPage } from '@/components/recurring/recurring-page';
import { PassengerRecurringList } from '@/components/recurring/passenger-recurring-list';
import { DriverTemplateControls } from '@/components/recurring/driver-template-controls';
export default function RecurringTripsScreen() {
  const { templateId } = useLocalSearchParams<{ templateId?: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<'driver' | 'passenger' | null>(null);
  if (!user)
    return (
      <RecurringPage title="Chuyến định kỳ">
        <Text className="p-5 text-muted">Đăng nhập để xem lịch.</Text>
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
            className={`min-h-11 flex-1 items-center justify-center rounded-lg ${selected === tab ? 'bg-surface' : ''}`}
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
  const { templates, loading, error, refetch } = useRecurringTemplates();
  const selectedTemplate = templates?.find((template) => template.id === expandedId);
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
  return (
    <>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/(tabs)/publish', params: { recurring: '1' } })}
          className="min-h-12 flex-row items-center justify-center gap-2 rounded-xl bg-brand-700 px-4"
        >
          <Plus size={18} color={colors.onPrimary} />
          <Text className="font-bold text-on-primary">Tạo lịch</Text>
        </Pressable>
        {loading && <ActivityIndicator color={colors.primary} />}
        {error && (
          <ErrorState
            variant="inline"
            message="Không tải được lịch."
            onRetry={() => void refetch()}
          />
        )}
        {!loading && !error && !templates?.length && (
          <EmptyState
            art="calendar"
            title="Chưa có lịch định kỳ"
            body="Tạo lịch cho tuyến bạn thường đi để đăng chuyến nhanh mỗi tuần."
          />
        )}
        {templates?.map((t) => (
          <View key={t.id} className="rounded-2xl border border-gray-100 bg-surface p-4">
            <View className="flex-row items-center justify-between gap-2">
              <Text
                className={`rounded-full px-3 py-1 text-xs font-semibold ${t.publicationMode === 'AUTOMATIC' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}`}
              >
                {t.publicationMode === 'AUTOMATIC' ? 'Tự động' : 'Thủ Công'}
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
                    {
                      label: 'Xuất phát',
                      name: t.originName,
                      address: t.originAddress,
                      time: t.localTime,
                    },
                    ...(t.restStopNames ?? []).map((name) => ({
                      label: 'Điểm nghỉ',
                      name,
                      address: null,
                      time: null,
                    })),
                    {
                      label: 'Điểm đến',
                      name: t.destinationName,
                      address: t.destinationAddress,
                      time: estimatedArrival(t),
                    },
                  ].map(({ label, name, address, time }, index) => {
                    const hint = stopArea({ stopName: name, stopAddress: address ?? undefined });
                    return (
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
                              <Coffee size={12} color={colors.warningStrong} />
                              <Text className="flex-1 text-xs font-semibold text-amber-900">
                                {name}
                              </Text>
                            </View>
                          ) : (
                            <>
                              <Text className="text-xs text-muted">{label}</Text>
                              <Text className="font-semibold text-ink">{name}</Text>
                              {hint && <Text className="mt-0.5 text-sm text-muted">{hint}</Text>}
                            </>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
                <RecurringWeekdayChips weekdays={t.weekdays} />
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
          <View className="flex-1 justify-end bg-ink/40">
            <SafeAreaView
              edges={['bottom']}
              accessibilityViewIsModal
              className="h-[80%] rounded-t-3xl bg-surface"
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
        <View style={StyleSheet.absoluteFill} className="z-10 justify-end bg-ink/40">
          <Pressable
            accessibilityLabel="Đóng menu"
            className="flex-1"
            onPress={() => setExpandedId(null)}
          />
          <SafeAreaView
            edges={['bottom']}
            accessibilityViewIsModal
            className="max-h-[85%] rounded-t-3xl bg-surface px-5"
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
                  <X size={20} color={colors.text} />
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
                <Clock size={18} color={colors.text} />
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
                <Pencil size={18} color={colors.text} />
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
  const hasEligibleDate = batch.preview?.dates.some((row) => row.state === 'ELIGIBLE');
  const dateLabel = (date: string) => formatVietnamDisplayDate(`${date}T12:00:00+07:00`);
  const shortDateLabel = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;
  return (
    <SafeAreaView className="flex-1 bg-surface">
      <ScreenHeader title={posted ? 'Đã đăng lịch chuyến' : 'Xác nhận lịch định kỳ'} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }}>
        {batch.loading && (
          <LoadingState
            message={batch.publishing ? 'Đang tạo chuyến cho bạn…' : 'Đang kiểm tra lịch định kỳ…'}
          />
        )}
        {batch.loadError && (
          <ErrorState
            variant="inline"
            message="Không tải được lịch."
            onRetry={() => void batch.refresh()}
          />
        )}
        {batch.preview && (
          <View className="gap-3 rounded-2xl bg-canvas p-4">
            <View className="flex-row flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <Text className="text-xs font-semibold text-muted">Khung đăng 7 ngày</Text>
              <Text className="ml-auto text-right font-bold text-ink">
                {shortDateLabel(batch.preview.windowStart)} –{' '}
                {shortDateLabel(batch.preview.windowEnd)}
              </Text>
            </View>
            <View className="flex-row items-start gap-3 border-t border-gray-200 pt-3">
              <Text className="flex-1 font-semibold text-ink">
                {batch.preview.template.originName} → {batch.preview.template.destinationName}
              </Text>
              <View className="shrink-0 flex-row items-center gap-1.5">
                <Clock size={16} color={colors.primary} />
                <Text className="font-semibold text-brand-700">
                  {batch.preview.template.localTime}
                </Text>
              </View>
            </View>
            <Text className="text-sm text-muted">
              Sau {dateLabel(batch.preview.windowEnd)}, bạn có thể dùng lại mẫu này để đăng đợt tiếp
              theo.
            </Text>
          </View>
        )}
        {batch.preview && <Text className="font-bold text-ink">Các ngày chạy trong đợt</Text>}
        {(posted ? batch.result?.outcomes : batch.preview?.dates)?.map((row) => {
          const enabled = row.state === 'ELIGIBLE' && !posted;
          const checked = enabled && batch.dates.includes(row.localDate);
          const isBlocked = row.state === 'BLOCKED';
          const hasDetail = !enabled && Boolean(row.tripId);
          const cardStyle =
            enabled && checked
              ? 'bg-primary-soft border-primary'
              : isBlocked
                ? 'bg-warning-soft border-warning'
                : 'bg-surface border-border';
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
              className={`rounded-2xl p-4 border flex-row items-center justify-between gap-3 ${cardStyle}`}
            >
              <View className="flex-1 gap-1.5">
                <View className="flex-row items-center gap-2">
                  {enabled &&
                    (checked ? (
                      <Icon icon={CircleCheck} size="sm" tone="primary" />
                    ) : (
                      <View className="w-[18px] h-[18px] rounded-full border border-border-strong bg-surface" />
                    ))}
                  {isBlocked && <Icon icon={CircleAlert} size="sm" tone="warning-strong" />}
                  <Text className="font-bold text-ink">{dateLabel(row.localDate)}</Text>
                </View>
                <Text className={isBlocked ? 'text-warning-text' : 'text-muted'}>
                  {row.state === 'PUBLISHED'
                    ? 'Đã đăng · Xem chuyến'
                    : row.state === 'EXISTING'
                      ? 'Đã có chuyến'
                      : row.state === 'OMITTED'
                        ? 'Không đăng ngày này'
                        : (row.reason ?? 'Có thể đăng')}
                </Text>
              </View>
              {hasDetail && <Icon icon={ChevronRight} size="sm" tone="muted" />}
            </Pressable>
          );
        })}
        {batch.result?.state === 'BLOCKED' && (
          <View className="bg-warning-soft rounded-xl p-4 gap-2 border border-warning/40">
            <Text className="text-warning-text font-bold">Chưa đăng chuyến nào</Text>
            {batch.result.outcomes
              .filter((row) => row.state === 'BLOCKED' || row.state === 'EXISTING')
              .map((row) => (
                <Text key={row.localDate} className="text-warning-text">
                  {dateLabel(row.localDate)}: {row.reason}
                </Text>
              ))}
          </View>
        )}
        {batch.error && <Text className="text-danger">{batch.error}</Text>}
        {!posted &&
          !batch.uncertain &&
          (batch.error?.includes('Phương tiện không còn đủ điều kiện đăng chuyến') ||
            batch.preview?.dates.some((row) => row.state === 'BLOCKED')) && (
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
              <Text className="text-primary font-semibold">Chỉnh mẫu lịch</Text>
            </Pressable>
          )}
      </ScrollView>
      {!posted && (hasEligibleDate || batch.uncertain) && (
        <View className="border-t border-gray-100 bg-surface px-5 py-3">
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
            <Text className="text-on-primary font-bold">
              {batch.publishing
                ? 'Đang đăng chuyến…'
                : batch.uncertain
                  ? 'Thử lại xác nhận đăng'
                  : `Xác nhận đăng ${batch.dates.length} chuyến`}
            </Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}
