/**
 * Bottom tab bar for the prototype's tab-root screens, mirroring app/(tabs)/_layout.tsx
 * (Trang chủ · Chuyến đi · Đăng chuyến · Tin nhắn · Tài khoản). The active tab sits on a
 * primary-soft pill (Waymo / Fresha pattern). Shown in the approved-driver view, so
 * "Đăng chuyến" is visible; passengers only get four tabs in the real app.
 */
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Car,
  House,
  MessageSquare,
  CirclePlus,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { useGo, type PrototypeScreenId } from '../navigation';

export type TabKey = 'home' | 'trips' | 'publish' | 'messages' | 'account';

const TABS: { key: TabKey; label: string; icon: LucideIcon; target: PrototypeScreenId }[] = [
  { key: 'home', label: 'Trang chủ', icon: House, target: 'home' },
  { key: 'trips', label: 'Chuyến đi', icon: Car, target: 'my-bookings' },
  { key: 'publish', label: 'Đăng chuyến', icon: CirclePlus, target: 'create-trip' },
  { key: 'messages', label: 'Tin nhắn', icon: MessageSquare, target: 'messages' },
  { key: 'account', label: 'Tài khoản', icon: UserRound, target: 'account' },
];

/** Which prototype screens are tab roots, and which tab they highlight. */
export const TAB_ROOTS: Partial<Record<PrototypeScreenId, TabKey>> = {
  home: 'home',
  'my-bookings': 'trips',
  'my-trips': 'trips',
  'create-trip': 'publish',
  messages: 'messages',
  account: 'account',
};

const UNREAD_MESSAGES = 2;

export function ProtoTabBar({ active }: { active: TabKey }) {
  const go = useGo();
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      className="flex-row bg-surface border-t border-neutral-100 px-1 pt-1.5"
      style={{ paddingBottom: Math.max(insets.bottom, 8) }}
    >
      {TABS.map(({ key, label, icon, target }) => {
        const selected = key === active;
        const a11y = key === 'messages' ? `${label}, ${UNREAD_MESSAGES} tin chưa đọc` : label;
        return (
          <Pressable
            key={key}
            onPress={() => (selected ? undefined : go(target, 'replace'))}
            accessibilityRole="tab"
            accessibilityLabel={a11y}
            accessibilityState={{ selected }}
            className="flex-1 items-center min-h-[52px] justify-center"
          >
            <View
              className={`w-14 h-8 rounded-full items-center justify-center ${
                selected ? 'bg-primary-soft' : ''
              }`}
            >
              <Icon icon={icon} size="md" tone={selected ? 'primary' : 'subtle'} />
              {key === 'messages' ? (
                <View className="absolute top-0 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-danger items-center justify-center">
                  <Text className="text-[10px] font-bold text-on-primary">{UNREAD_MESSAGES}</Text>
                </View>
              ) : null}
            </View>
            <Text
              className={`text-[10px] mt-0.5 ${selected ? 'font-semibold text-primary' : 'text-muted'}`}
              numberOfLines={1}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
