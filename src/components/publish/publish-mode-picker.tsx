import { LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { UberTileIcon, type UberTileName } from '@/components/ui/uber-tile-icon';
import { colors } from '@/theme/colors';

interface Props {
  recurring: boolean;
  disabled: boolean;
  onChange: (recurring: boolean) => void;
  onManage: () => void;
}
const options: {
  recurring: boolean;
  title: string;
  tile: UberTileName;
}[] = [
  {
    recurring: false,
    title: 'Chuyến lẻ',
    tile: 'publish',
  },
  {
    recurring: true,
    title: 'Định kỳ',
    tile: 'calendar',
  },
];
export function PublishModePicker({ recurring, disabled, onChange, onManage }: Props) {
  return (
    <View cssInterop={false} style={styles.container}>
      <Text cssInterop={false} style={styles.heading}>
        Loại chuyến
      </Text>
      <View
        cssInterop={false}
        accessibilityRole="radiogroup"
        accessibilityLabel="Loại chuyến"
        style={styles.options}
      >
        {options.map(({ recurring: value, title, tile }) => {
          const selected = value === recurring;
          return (
            <Pressable
              key={title}
              cssInterop={false}
              disabled={disabled}
              onPress={() => {
                if (value === recurring) return;
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                onChange(value);
              }}
              accessibilityRole="radio"
              accessibilityLabel={title}
              accessibilityState={{ checked: selected, disabled }}
              style={({ pressed }) => [
                styles.option,
                selected && styles.selected,
                pressed && styles.pressed,
                disabled && styles.disabled,
              ]}
            >
              {/* Selection reads from the green border, fill and title; no radio dot. */}
              <UberTileIcon name={tile} size={40} />
              <Text
                cssInterop={false}
                numberOfLines={1}
                style={[styles.title, selected && styles.selectedTitle]}
              >
                {title}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {/* Schedule management only matters for recurring trips. */}
      {recurring && (
        <View cssInterop={false} style={styles.recurringBox}>
          {/* <Text cssInterop={false} style={styles.note}>
            Bạn sẽ xem và xác nhận các ngày trong 7 ngày tới trước khi đăng.
          </Text> */}
          <Pressable
            cssInterop={false}
            disabled={disabled}
            onPress={onManage}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.manage,
              pressed && styles.pressed,
              disabled && styles.disabled,
            ]}
          >
            <Text cssInterop={false} style={styles.link}>
              Quản lý lịch định kỳ
            </Text>
            <Icon icon={ChevronRight} size="sm" tone="primary" />
          </Pressable>
        </View>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: { marginBottom: 24, gap: 10 },
  heading: { fontSize: 16, fontWeight: '700', color: colors.text },
  options: { flexDirection: 'row', gap: 10 },
  // Icon on the left, label on its right: one compact row per option.
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.white,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  pressed: { opacity: 0.85 },
  title: { fontSize: 15, fontWeight: '700', color: colors.text },
  selectedTitle: { color: colors.primary },
  recurringBox: {
    paddingHorizontal: 14,
    paddingTop: 10,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  note: { fontSize: 13, lineHeight: 18, color: colors.textMuted },
  manage: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  link: { fontSize: 14, fontWeight: '600', color: colors.primary },
  disabled: { opacity: 0.5 },
});
