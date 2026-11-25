import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions, type ColorValue } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Tabs } from 'expo-router';
import { PlatformPressable } from 'expo-router/react-navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/context/auth.context';
import { useUnreadChatCount } from '@/hooks/use-unread-chat-count';
import { useIsDriverApproved } from '@/hooks/use-is-driver-approved';
import { UberGlyph } from '@/components/ui/uber-glyph';
import { colors, semanticColors } from '@/theme/colors';

const ICON_SIZE = 22;
const TAB_BAR_CONTENT_HEIGHT = 68;
const TAB_BAR_RADIUS = 36;

function TabGlassBackground() {
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { borderRadius: TAB_BAR_RADIUS - 1, overflow: 'hidden' }]}
    >
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="tab-gloss" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.primarySoft} />
            <Stop offset="1" stopColor={semanticColors['tab-glass']} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#tab-gloss)" />
      </Svg>
    </View>
  );
}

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

const HomeTabLabel = createTabLabel('Trang chủ');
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
    <View style={styles.root}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarBackground: TabGlassBackground,
          tabBarButton: (props) => (
            // The default borderless Android ripple flashes over the glass bar's rounded corners.
            <PlatformPressable
              {...props}
              android_ripple={{ color: 'transparent', borderless: false }}
            />
          ),
          tabBarLabelPosition: 'below-icon',
          tabBarHideOnKeyboard: true,
          tabBarStyle: {
            // Stay in layout flow so list ends and sticky publishing actions are not covered.
            marginLeft: Math.max(insets.left, 12),
            marginRight: Math.max(insets.right, 12),
            marginBottom: insets.bottom + 8,
            height: TAB_BAR_CONTENT_HEIGHT + extraLabelHeight,
            paddingHorizontal: 5,
            paddingVertical: 5,
            paddingBottom: 5,
            borderRadius: TAB_BAR_RADIUS,
            borderTopWidth: 1,
            borderWidth: 1,
            borderColor: colors.primaryBorder,
            backgroundColor: semanticColors['tab-glass'],
            shadowColor: colors.primaryDeep,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.13,
            shadowRadius: 14,
            elevation: 3,
          },
          tabBarItemStyle: {
            borderRadius: 28,
            minHeight: 44,
            marginHorizontal: 1,
            overflow: 'hidden',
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
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
});
