import React from 'react';
import { Text, View, useWindowDimensions, type ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/context/auth.context';
import { useUnreadChatCount } from '@/hooks/use-unread-chat-count';
import { useIsDriverApproved } from '@/hooks/use-is-driver-approved';
import { UberGlyph } from '@/components/ui/uber-glyph';
import { colors } from '@/theme/colors';

const ICON_SIZE = 22;
// Visual (icon + label) height of the bar; the safe-area bottom inset is
// added on top of this at render time so the bar never sits under the
// iOS Home Indicator or an Android gesture/3-button nav bar.
const TAB_BAR_CONTENT_HEIGHT = 52;

type TabIconProps = { focused: boolean };

function HomeTabIcon({ focused }: TabIconProps) {
  return <UberGlyph name="home" size={ICON_SIZE} tone={focused ? 'primary' : 'subtle'} />;
}
function MyTripsTabIcon({ focused }: TabIconProps) {
  return <UberGlyph name="car" size={ICON_SIZE} tone={focused ? 'primary' : 'subtle'} />;
}
function PublishTabIcon({ focused }: TabIconProps) {
  return <UberGlyph name="publish" size={ICON_SIZE} tone={focused ? 'primary' : 'subtle'} />;
}
function MessagesTabIcon({ focused }: TabIconProps) {
  const { user } = useAuth();
  return (
    <View style={{ width: ICON_SIZE, height: ICON_SIZE, overflow: 'visible' }}>
      <UberGlyph name="chat" size={ICON_SIZE} tone={focused ? 'primary' : 'subtle'} />
      {user && <MessagesTabBadge key={user.id} />}
    </View>
  );
}

function MessagesTabBadge() {
  const count = useUnreadChatCount();
  return count > 0 ? (
    <View
      accessible
      accessibilityLabel={`${count} tin chưa đọc`}
      style={{ position: 'absolute', top: -5, right: -8, zIndex: 1, minWidth: 16, height: 16 }}
      className="items-center justify-center rounded-full bg-primary px-1"
    >
      <Text className="text-[10px] font-bold text-on-primary">{count > 99 ? '99+' : count}</Text>
    </View>
  ) : null;
}
function ProfileTabIcon({ focused }: TabIconProps) {
  return <UberGlyph name="account" size={ICON_SIZE} tone={focused ? 'primary' : 'subtle'} />;
}

type TabLabelProps = { color: ColorValue; focused: boolean };

function createTabLabel(title: string) {
  return function TabLabel({ color, focused }: TabLabelProps) {
    return (
      <Text
        numberOfLines={2}
        style={{
          color,
          fontSize: 10,
          fontWeight: focused ? '700' : '400',
          marginTop: 2,
          textAlign: 'center',
        }}
      >
        {title}
      </Text>
    );
  };
}

const HomeTabLabel = () => null;
const MyTripsTabLabel = createTabLabel('Chuyến đi');
const PublishTabLabel = createTabLabel('Đăng chuyến');
const MessagesTabLabel = createTabLabel('Tin nhắn');
const ProfileTabLabel = createTabLabel('Tài khoản');

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const extraLabelHeight = width / fontScale < 350 ? Math.ceil(16 * fontScale) : 0;
  const isDriverApproved = useIsDriverApproved();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.surfaceMuted,
          height: TAB_BAR_CONTENT_HEIGHT + extraLabelHeight + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 8),
        },
        tabBarItemStyle: {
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
          tabBarAccessibilityLabel: 'Tin nhắn',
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
