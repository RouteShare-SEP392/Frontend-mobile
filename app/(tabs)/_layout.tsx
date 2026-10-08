import React from 'react';
import { Text, type ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnreadMessageCount } from '@/stores/use-messages-store';
import { useIsDriverApproved } from '@/hooks/use-is-driver-approved';
import { Home, Car, MessageSquare, PlusCircle, User } from 'lucide-react-native';

const ACTIVE_COLOR = '#1F5C45';
const INACTIVE_COLOR = '#9ca3af';
const ICON_SIZE = 22;
// Visual (icon + label) height of the bar; the safe-area bottom inset is
// added on top of this at render time so the bar never sits under the
// iOS Home Indicator or an Android gesture/3-button nav bar.
const TAB_BAR_CONTENT_HEIGHT = 52;

type TabIconProps = { color: ColorValue };

function HomeTabIcon({ color }: TabIconProps) {
  return <Home size={ICON_SIZE} color={color} />;
}
function MyTripsTabIcon({ color }: TabIconProps) {
  return <Car size={ICON_SIZE} color={color} />;
}
function PublishTabIcon({ color }: TabIconProps) {
  return <PlusCircle size={ICON_SIZE} color={color} />;
}
function MessagesTabIcon({ color }: TabIconProps) {
  return <MessageSquare size={ICON_SIZE} color={color} />;
}
function ProfileTabIcon({ color }: TabIconProps) {
  return <User size={ICON_SIZE} color={color} />;
}

type TabLabelProps = { color: ColorValue; focused: boolean };

// Factory instead of one component with a `title` prop: keeps each label a
// stable, ready-made function (created once at module load, not per render)
// so it can be passed directly as `tabBarLabel` without an inline closure.
function createTabLabel(title: string) {
  return function TabLabel({ color, focused }: TabLabelProps) {
    return (
      <Text
        numberOfLines={1}
        style={{
          color,
          fontSize: 10,
          fontWeight: focused ? '600' : '400',
          marginTop: 2,
        }}
      >
        {title}
      </Text>
    );
  };
}

const HomeTabLabel = createTabLabel('Trang chủ');
const MyTripsTabLabel = createTabLabel('Chuyến đi');
const PublishTabLabel = createTabLabel('Đăng chuyến');
const MessagesTabLabel = createTabLabel('Tin nhắn');
const ProfileTabLabel = createTabLabel('Tài khoản');

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const unreadCount = useUnreadMessageCount();
  const isDriverApproved = useIsDriverApproved();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ACTIVE_COLOR,
        tabBarInactiveTintColor: INACTIVE_COLOR,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#f3f4f6',
          height: TAB_BAR_CONTENT_HEIGHT + insets.bottom,
          paddingTop: 8,
          // Reserve the full safe-area inset on notched/gesture-nav devices,
          // but keep a minimum of 8px on older devices where inset is 0.
          paddingBottom: Math.max(insets.bottom, 8),
        },
        tabBarItemStyle: {
          // Keeps the tappable area comfortably above the 44x44 minimum
          // regardless of icon/label content height.
          paddingVertical: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Trang chủ',
          tabBarIcon: HomeTabIcon,
          tabBarLabel: HomeTabLabel,
          tabBarAccessibilityLabel: 'Trang chủ',
        }}
      />
      <Tabs.Screen
        name="my-trips"
        options={{
          title: 'Chuyến đi',
          tabBarIcon: MyTripsTabIcon,
          tabBarLabel: MyTripsTabLabel,
          tabBarAccessibilityLabel: 'Chuyến đi của tôi',
        }}
      />
      {/* Only verified drivers get the "Đăng chuyến" tab; passengers never see it. */}
      <Tabs.Screen
        name="publish"
        options={{
          title: 'Đăng chuyến',
          href: isDriverApproved ? undefined : null,
          tabBarIcon: PublishTabIcon,
          tabBarLabel: PublishTabLabel,
          tabBarAccessibilityLabel: 'Đăng chuyến',
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Tin nhắn',
          tabBarIcon: MessagesTabIcon,
          tabBarLabel: MessagesTabLabel,
          tabBarAccessibilityLabel:
            unreadCount > 0 ? `Tin nhắn, ${unreadCount} tin chưa đọc` : 'Tin nhắn',
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarBadgeStyle: { backgroundColor: '#ef4444', fontSize: 10 },
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Tài khoản',
          tabBarIcon: ProfileTabIcon,
          tabBarLabel: ProfileTabLabel,
          tabBarAccessibilityLabel: 'Tài khoản',
        }}
      />
    </Tabs>
  );
}
