import { recurringCalendar } from '@/lib/recurring-calendar';
import { RouteMarker } from '@/components/common/route-marker';
import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, Switch, StyleSheet } from 'react-native';
import { ChevronDown, ChevronUp, Info } from 'lucide-react-native';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import { PublishItinerarySummary } from './publish-itinerary-summary';
import { PublishSubmitFooter } from './publish-submit-footer';
import { colors } from '@/theme/colors';

export function PublishScheduleStep({
  wizard: w,
  showSubmit = true,
  recurringReview,
}: {
  wizard: ReturnType<typeof usePublishTrip>;
  showSubmit?: boolean;
  recurringReview?: React.ReactNode;
}) {
  const [calendarNow] = useState(Date.now);
  const calendar = recurringCalendar(
    w.recurringWeekdays,
    w.departureTimeStr,
    calendarNow,
    w.settings?.minDepartureLeadMinutes ?? 0,
  );
  const [notesOpen, setNotesOpen] = useState(false);
  const [itineraryOpen, setItineraryOpen] = useState(false);
  const NotesChevron = notesOpen ? ChevronUp : ChevronDown;
  const RouteChevron = itineraryOpen ? ChevronUp : ChevronDown;
  return (
    <View cssInterop={false} style={styles.root}>
      <View cssInterop={false} style={styles.summary}>
        <View cssInterop={false} style={styles.row}>
          <Text cssInterop={false} style={styles.eyebrow}>
            {w.editingTrip ? 'CẬP NHẬT CHUYẾN' : w.recurring ? 'CHUYẾN ĐỊNH KỲ' : 'CHUYẾN LẺ'}
          </Text>
          <Pressable
            cssInterop={false}
            accessibilityRole="button"
            accessibilityLabel="Sửa lộ trình và đơn giá"
            disabled={w.isSubmitting}
            onPress={() => w.setCurrentStep(4)}
            style={styles.edit}
          >
            <Text cssInterop={false} style={styles.link}>
              {w.editingTrip ? 'Sửa lộ trình' : 'Chỉnh sửa'}
            </Text>
          </Pressable>
        </View>
        <View cssInterop={false} style={styles.route}>
          <View cssInterop={false} style={styles.connector} />
          {[w.origin, w.destination].map((point, i) => (
            <View cssInterop={false} key={i} style={styles.routeRow}>
              <RouteMarker kind={i === 0 ? 'origin' : 'destination'} />
              <Text
                cssInterop={false}
                accessibilityLabel={`${i === 0 ? 'Xuất phát' : 'Điểm đến'}: ${point?.label ?? ''}`}
                numberOfLines={1}
                style={styles.place}
              >
                {point?.label}
              </Text>
            </View>
          ))}
        </View>
        <Text cssInterop={false} style={styles.meta}>
          {w.recurring
            ? w.departureTimeStr
            : w.departureIso
              ? formatVietnamTimestamp(w.departureIso)
              : 'Chưa chọn giờ'}{' '}
          · {w.seatsOffered} ghế · {w.routeData?.distanceKm.toFixed(1)} km
        </Text>
      </View>
      {w.recurring && (
        <View cssInterop={false} style={styles.repeatCard}>
          <View cssInterop={false} style={styles.row}>
            <View cssInterop={false} style={styles.flex}>
              <Text cssInterop={false} style={styles.title}>
                Lịch chạy đã chọn
              </Text>
              <Text cssInterop={false} style={styles.hint}>
                {w.departureTimeStr} ·{' '}
                {[1, 2, 3, 4, 5, 6, 0]
                  .filter((day) => w.recurringWeekdays.includes(day))
                  .map((day) => (day === 0 ? 'CN' : `T${day + 1}`))
                  .join(', ')}
              </Text>
            </View>
            <Pressable
              cssInterop={false}
              accessibilityRole="button"
              accessibilityLabel="Sửa lịch chạy"
              disabled={w.isSubmitting}
              onPress={() => w.setCurrentStep(2)}
              style={styles.edit}
            >
              <Text cssInterop={false} style={styles.link}>
                Sửa lịch
              </Text>
            </Pressable>
          </View>
          {recurringReview ?? (
            <Text cssInterop={false} style={styles.hint}>
              {calendar.dates.length} chuyến dự kiến · {calendar.start.slice(8, 10)}/
              {calendar.start.slice(5, 7)} – {calendar.end.slice(8, 10)}/{calendar.end.slice(5, 7)}
            </Text>
          )}
        </View>
      )}
      <View cssInterop={false} style={styles.card}>
        <View cssInterop={false} style={styles.option}>
          <View cssInterop={false} style={styles.flex}>
            <Text cssInterop={false} style={styles.title}>
              Duyệt đặt chỗ
            </Text>
            <Text cssInterop={false} style={styles.hint}>
              {w.isInstantBooking
                ? 'Tự động duyệt yêu cầu đủ điều kiện'
                : 'Thủ công · Xem và duyệt từng yêu cầu'}
            </Text>
          </View>
          <Switch
            accessibilityLabel="Duyệt tự động"
            disabled={w.isSubmitting || w.editingTrip}
            value={w.isInstantBooking}
            onValueChange={w.setIsInstantBooking}
            trackColor={{ true: colors.primary }}
          />
        </View>
        <Pressable
          cssInterop={false}
          accessibilityRole="button"
          accessibilityState={{ expanded: notesOpen }}
          onPress={() => setNotesOpen(!notesOpen)}
          style={styles.option}
        >
          <View cssInterop={false} style={styles.flex}>
            <Text cssInterop={false} style={styles.title}>
              Ghi chú cho khách
            </Text>
            <Text cssInterop={false} numberOfLines={1} style={styles.hint}>
              {w.driverNotes || (w.editingTrip ? 'Không có ghi chú' : 'Thêm ghi chú (tùy chọn)')}
            </Text>
          </View>
          <NotesChevron size={18} color={colors.textSecondary} />
        </Pressable>
        {notesOpen && (
          <TextInput
            cssInterop={false}
            accessibilityLabel="Ghi chú cho hành khách"
            editable={!w.isSubmitting && !w.editingTrip}
            multiline
            value={w.driverNotes}
            onChangeText={w.setDriverNotes}
            placeholder="Ví dụ: hành lý gọn, không hút thuốc…"
            placeholderTextColor={colors.textSubtle}
            style={styles.input}
          />
        )}
        <Pressable
          cssInterop={false}
          accessibilityRole="button"
          accessibilityState={{ expanded: itineraryOpen }}
          onPress={() => setItineraryOpen(!itineraryOpen)}
          style={[styles.option, styles.lastOption]}
        >
          <View cssInterop={false} style={styles.flex}>
            <Text cssInterop={false} style={styles.title}>
              Lộ trình & điểm nghỉ
            </Text>
            <Text cssInterop={false} style={styles.hint}>
              {w.waypoints.length
                ? `${w.waypoints.length} điểm nghỉ · Xem giờ đến và rời`
                : 'Không có điểm nghỉ · Xem lịch trình'}
            </Text>
          </View>
          <RouteChevron size={18} color={colors.textSecondary} />
        </Pressable>
        {itineraryOpen && (
          <View cssInterop={false} style={styles.detail}>
            <PublishItinerarySummary wizard={w} embedded />
          </View>
        )}
      </View>
      <View cssInterop={false} style={styles.notice}>
        <Info size={17} color={colors.primary} />
        <View cssInterop={false} style={styles.flex}>
          <Text cssInterop={false} style={styles.noticeTitle}>
            Lưu ý khi đón/trả
          </Text>
          <Text cssInterop={false} style={styles.hint}>
            Chỉ dừng tại nơi an toàn, được phép dừng xe.
          </Text>
        </View>
      </View>
      {!w.schedule.isValid && (
        <Text cssInterop={false} accessibilityRole="alert" style={styles.error}>
          Lịch trình chưa hợp lệ. Mở lộ trình để kiểm tra giờ và điểm nghỉ.
        </Text>
      )}
      {w.settingsError && (
        <Text cssInterop={false} style={styles.error}>
          {w.settingsError}
        </Text>
      )}
      {showSubmit && <PublishSubmitFooter wizard={w} />}
    </View>
  );
}
const styles = StyleSheet.create({
  root: { gap: 14, paddingBottom: 24 },
  summary: { padding: 16, paddingTop: 4, borderRadius: 18, backgroundColor: colors.white, gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  eyebrow: { fontSize: 11, letterSpacing: 0.8, fontWeight: '700', color: colors.primary },
  edit: { minHeight: 44, minWidth: 64, justifyContent: 'center', alignItems: 'flex-end' },
  link: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  route: { gap: 12, position: 'relative' },
  connector: {
    position: 'absolute',
    left: 11.5,
    top: 12,
    bottom: 12,
    width: 1,
    backgroundColor: colors.primaryBorder,
  },
  routeRow: { minHeight: 24, flexDirection: 'row', alignItems: 'center', gap: 10 },
  place: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.text },
  meta: { marginLeft: 34, fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  repeatCard: { padding: 12, borderRadius: 18, backgroundColor: colors.white, gap: 12 },
  card: { borderRadius: 18, backgroundColor: colors.white, paddingHorizontal: 16 },
  option: {
    minHeight: 70,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  lastOption: { borderBottomWidth: 0 },
  flex: { flex: 1, gap: 5 },
  title: { fontSize: 14, fontWeight: '600', color: colors.text },
  hint: { color: colors.textSecondary, fontSize: 12, lineHeight: 17 },
  input: {
    minHeight: 80,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.canvas,
    color: colors.text,
    textAlignVertical: 'top',
    marginBottom: 12,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    backgroundColor: colors.primarySoft,
    borderRadius: 12,
  },
  noticeTitle: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  detail: { paddingBottom: 16 },
  error: { color: colors.danger, fontSize: 12 },
});
