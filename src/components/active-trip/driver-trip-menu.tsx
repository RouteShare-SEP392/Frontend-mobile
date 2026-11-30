import React, { useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ellipsis } from 'lucide-react-native';
import { CircleX, TriangleAlert } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { useRouter } from 'expo-router';
import { TripInterruptionDialog } from './trip-interruption-dialog';
import { colors } from '@/theme/colors';

export function DriverTripMenu({
  tripId,
  canCancel,
  canReportBreakdown,
  onChanged,
}: {
  tripId: string;
  canCancel: boolean;
  canReportBreakdown: boolean;
  onChanged: () => Promise<unknown>;
}) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const trigger = useRef<React.ComponentRef<typeof View>>(null);
  const pendingBreakdown = useRef<(() => void) | null>(null);
  const { width, height } = useWindowDimensions();
  const [anchor, setAnchor] = useState({ top: 80, right: 16 });
  const openMenu = () => {
    trigger.current?.measureInWindow((x, y, w, h) => {
      setAnchor({
        top: Math.max(16, Math.min(y + h + 4, height - 156)),
        right: Math.max(12, width - x - w),
      });
    });
    setExpanded(true);
  };
  if (!canCancel && !canReportBreakdown) return null;
  const menu = (openBreakdown?: () => void) => (
    <View style={s.root}>
      <Pressable
        ref={trigger}
        accessibilityRole="button"
        accessibilityLabel="Tùy chọn chuyến đi"
        accessibilityState={{ expanded }}
        onPress={openMenu}
        style={s.trigger}
      >
        <Icon icon={Ellipsis} size="md" tone="muted" />
      </Pressable>
      <Modal
        visible={expanded}
        transparent
        statusBarTranslucent
        animationType="none"
        onRequestClose={() => setExpanded(false)}
        onDismiss={() => {
          const action = pendingBreakdown.current;
          pendingBreakdown.current = null;
          action?.();
        }}
      >
        <View style={s.overlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đóng tùy chọn chuyến đi"
            style={StyleSheet.absoluteFill}
            onPress={() => setExpanded(false)}
          />
          <View style={[s.menu, anchor]}>
            {canReportBreakdown && (
              <Pressable
                accessibilityRole="button"
                style={s.item}
                onPress={() => {
                  setExpanded(false);
                  // iOS presents the confirmation only after the menu modal closes.
                  if (Platform.OS === 'ios') pendingBreakdown.current = openBreakdown ?? null;
                  else openBreakdown?.();
                }}
              >
                <Icon icon={TriangleAlert} size="md" tone="warning" />
                <Text style={s.label}>Báo xe hỏng</Text>
              </Pressable>
            )}
            {canCancel && (
              <Pressable
                accessibilityRole="button"
                style={s.item}
                onPress={() => {
                  setExpanded(false);
                  router.push({ pathname: '/trip-change', params: { tripId } });
                }}
              >
                <Icon icon={CircleX} size="md" tone="danger" />
                <Text style={[s.label, { color: colors.danger }]}>Hủy chuyến</Text>
              </Pressable>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
  return canReportBreakdown ? (
    <TripInterruptionDialog tripId={tripId} onChanged={onChanged} renderTrigger={menu} />
  ) : (
    menu()
  );
}
const s = StyleSheet.create({
  root: { position: 'relative' },
  overlay: { flex: 1 },
  trigger: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: colors.surfaceMuted,
  },
  menu: {
    position: 'absolute',
    width: 204,
    borderRadius: 16,
    padding: 4,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 8,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },
  item: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
  },
  label: { fontSize: 14, fontWeight: '500', color: colors.text },
});
