import { RecurringWeekdays } from './recurring-weekdays';
import React from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Switch,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { PublishItinerarySummary } from './publish-itinerary-summary';
import { colors } from '@/theme/colors';
export function PublishScheduleStep({ wizard: w }: { wizard: ReturnType<typeof usePublishTrip> }) {
  const valid =
    w.settingsReady &&
    w.baseline.isConfirmed &&
    !w.baseline.busy &&
    w.isRouteCurrent &&
    w.schedule.isValid &&
    Number.isFinite(w.costPerKm) &&
    w.settings &&
    w.costPerKm >= w.settings.minCostPerKm &&
    w.costPerKm <= w.settings.maxCostPerKm;
  return (
    <View cssInterop={false} style={styles.root}>
      <View cssInterop={false} style={styles.card}>
        <View cssInterop={false} style={styles.row}>
          <View cssInterop={false} style={styles.flex}>
            <Text cssInterop={false} style={styles.title}>
              Tự động duyệt đặt chỗ
            </Text>
            <Text cssInterop={false} style={styles.hint}>
              Tắt để xem trước và duyệt từng yêu cầu.
            </Text>
          </View>
          <Switch
            disabled={w.isSubmitting || w.editingTrip}
            value={w.isInstantBooking}
            onValueChange={w.setIsInstantBooking}
            accessibilityLabel="Duyệt tự động"
          />
        </View>
        <Text cssInterop={false} style={styles.hint}>
          Khi bật, mọi yêu cầu đủ điều kiện được duyệt ngay. Bạn chịu trách nhiệm có thể dừng
          đón/trả an toàn tại vị trí khách chọn trên tuyến.
        </Text>
      </View>
      {w.recurring && (
        <View cssInterop={false} style={styles.card}>
          <Text cssInterop={false} style={styles.title}>
            Lặp lại vào các ngày
          </Text>
          <RecurringWeekdays
            value={w.recurringWeekdays}
            onChange={w.setRecurringWeekdays}
            disabled={w.isSubmitting}
          />
          <Text cssInterop={false} style={styles.hint}>
            Giờ và lộ trình này là mẫu. Bạn sẽ xem lại từng ngày trong 7 ngày tới trước khi đăng.
          </Text>
        </View>
      )}
      <TextInput
        cssInterop={false}
        accessibilityLabel="Ghi chú cho hành khách"
        editable={!w.isSubmitting && !w.editingTrip}
        multiline
        value={w.driverNotes}
        onChangeText={w.setDriverNotes}
        placeholder="Ghi chú cho hành khách (tùy chọn)"
        placeholderTextColor={colors.textSubtle}
        style={styles.input}
      />
      <PublishItinerarySummary wizard={w} />
      <Text cssInterop={false} style={styles.title}>
        {Number.isFinite(w.costPerKm) ? w.costPerKm.toLocaleString('vi-VN') : '—'} đ/km · Tổng san
        sẻ dự kiến{' '}
        {Number.isFinite(w.estimatedFareTotal) ? w.estimatedFareTotal.toLocaleString('vi-VN') : '—'}{' '}
        đ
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
          Sửa lộ trình & đơn giá
        </Text>
      </Pressable>
      {w.settingsError && (
        <Text cssInterop={false} style={styles.error}>
          {w.settingsError}
        </Text>
      )}
      <Pressable
        cssInterop={false}
        accessibilityRole="button"
        accessibilityLabel="Đăng chuyến đi"
        disabled={w.isSubmitting || !valid}
        onPress={w.handleSubmitTrip}
        style={[styles.button, (w.isSubmitting || !valid) && styles.disabled]}
      >
        {w.isSubmitting ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <Text cssInterop={false} style={styles.buttonText}>
            {w.editingTrip
              ? 'Xem tác động thay đổi'
              : w.recurring
                ? 'Lưu mẫu & xem lịch 7 ngày'
                : 'Đăng chuyến đi'}
          </Text>
        )}
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { gap: 16, paddingVertical: 16 },
  card: {
    padding: 16,
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1, gap: 4 },
  title: { color: colors.text, fontSize: 15, fontWeight: '700' },
  hint: { color: colors.textSecondary, fontSize: 12 },
  input: {
    minHeight: 90,
    padding: 16,
    borderRadius: 12,
    color: colors.text,
    backgroundColor: colors.white,
    textAlignVertical: 'top',
  },
  edit: { minHeight: 44, justifyContent: 'center' },
  link: { color: colors.primary, fontWeight: '600' },
  error: { color: colors.danger },
  button: {
    minHeight: 48,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  disabled: { backgroundColor: colors.borderStrong },
  buttonText: { color: colors.white, fontWeight: '700' },
});
