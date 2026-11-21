import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { CalendarDays, Check, ChevronDown, ChevronUp, CircleStop } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { Card, ListRow } from '@/components/ui/primitives';
import type { RecurringEnrollment } from '@/types/recurring-enrollment';
import { EnrollmentModeIcon } from './enrollment-mode-icon';

type Mode = RecurringEnrollment['mode'];
const MODE_LABEL: Record<Mode, string> = {
  REMIND_TO_BOOK: 'Nhắc tôi xác nhận',
  AUTO_BOOK: 'Tự động đặt chỗ',
};
const MODE_HINT: Record<Mode, string> = {
  REMIND_TO_BOOK: 'Bạn tự xác nhận từng lời mời.',
  AUTO_BOOK: 'Tự đặt khi đúng lịch và còn chỗ.',
};

/** Booking-mode setting for an approved enrollment. */
export function EnrollmentModeSetting({
  mode,
  busy,
  onChange,
}: {
  mode: Mode;
  busy: boolean;
  onChange: (mode: Mode) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Card className="gap-2">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((value) => !value)}
        className="min-h-11 flex-row items-center justify-between gap-2"
      >
        <EnrollmentModeIcon automatic={mode === 'AUTO_BOOK'} />
        <View className="min-w-0 flex-1">
          <Text className="font-semibold text-ink">Khi tài xế mở chuyến mới</Text>
          <Text className="text-xs text-muted">{MODE_LABEL[mode]}</Text>
        </View>
        <Icon icon={open ? ChevronUp : ChevronDown} size="sm" tone="primary" />
      </Pressable>
      {open &&
        (['REMIND_TO_BOOK', 'AUTO_BOOK'] as const).map((option) => (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked: mode === option, disabled: busy }}
            disabled={busy || mode === option}
            className={`min-h-12 flex-row items-center gap-2 rounded-xl border-2 p-3 ${
              mode === option ? 'border-primary' : 'border-border'
            }`}
            onPress={() => onChange(option)}
          >
            <EnrollmentModeIcon automatic={option === 'AUTO_BOOK'} />
            <View className="min-w-0 flex-1">
              <Text className="font-semibold text-ink">{MODE_LABEL[option]}</Text>
              <Text className="text-xs text-muted">{MODE_HINT[option]}</Text>
            </View>
            {mode === option && <Icon icon={Check} size="sm" tone="primary" />}
          </Pressable>
        ))}
    </Card>
  );
}

/** Visible management actions, replacing the hidden "⋯" menu. */
export function EnrollmentManageSection({
  busy,
  onChangeWeekdays,
  onStop,
}: {
  busy: boolean;
  onChangeWeekdays: () => void;
  onStop: () => void;
}) {
  return (
    <View className="mt-2">
      <Text className="mb-1 font-bold text-ink">Quản lý</Text>
      <Card className="px-3 py-1">
        <ListRow
          icon={CalendarDays}
          iconTone="primary"
          title="Đổi ngày đi"
          subtitle="Tài xế cần duyệt lịch mới"
          disabled={busy}
          onPress={onChangeWeekdays}
        />
        <View className="h-px bg-border" />
        <ListRow
          icon={CircleStop}
          danger
          title="Dừng đăng ký định kỳ"
          subtitle="Các đặt chỗ đã tạo vẫn được giữ"
          disabled={busy}
          onPress={() =>
            Alert.alert('Dừng đăng ký định kỳ?', 'Các đặt chỗ đã tạo từ lịch này vẫn được giữ.', [
              { text: 'Quay lại', style: 'cancel' },
              { text: 'Dừng đăng ký', style: 'destructive', onPress: onStop },
            ])
          }
        />
      </Card>
    </View>
  );
}
