import React from 'react';
import { View, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHomeScreen } from '@/hooks/use-home-screen';
import { useHomeSummary } from '@/hooks/use-home-summary';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { HomeHeader } from '@/components/home/home-header';
import { HomeSearchEntry } from '@/components/home/home-search-entry';
import { HomeServiceGrid } from '@/components/home/home-service-grid';
import { UpcomingTripCard } from '@/components/home/upcoming-trip-card';
import { PhoneVerificationBanner } from '@/components/home/phone-verification-banner';
import { HomeRecentSearches } from '@/components/home/home-recent-searches';
import { HomeFrequentRoutes } from '@/components/home/home-frequent-routes';

/**
 * Home — deliberately light: no map, no address input, no network images.
 * Searching happens on /search, opened from the fake search box.
 */
export default function HomeScreen() {
  const home = useHomeScreen();
  const { upcomingTrip } = useHomeSummary();
  const { sendTestNotification, isSendingTest } = usePushNotifications();

  const handleTestNotification = async () => {
    if (isSendingTest) return;

    Alert.alert(
      'Thử nghiệm thông báo FCM 🔔',
      'Bạn có muốn gửi ngay một thông báo đẩy thử nghiệm tới thiết bị này không?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Bắn ngay 🚀',
          onPress: async () => {
            const res = await sendTestNotification(
              'RouteShare: Chuyến đi sắp khởi hành! ⏰',
              'Tài xế đang tới điểm đón trong 5 phút nữa. Hãy chuẩn bị nhé! 🚗',
            );
            if (res.success) {
              Alert.alert(
                'Thành công! 🚀',
                'Thông báo FCM đã được bắn thành công. Vui lòng kéo thanh thông báo từ đỉnh màn hình xuống để xem!',
              );
            } else {
              Alert.alert(
                'Lỗi gửi thông báo',
                'Không thể gửi thông báo. Hãy kiểm tra kết nối mạng và đảm bảo đã đăng nhập.',
              );
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-brand-700" edges={['top']}>
      <ScrollView className="flex-1 bg-canvas" showsVerticalScrollIndicator={false}>
        {/* ── 1. Header ── */}
        <View className="bg-brand-700 px-5 pt-2 pb-11">
          <HomeHeader
            avatarUrl={home.avatarUrl}
            initials={home.initials}
            displayName={home.displayName}
            greeting={home.greeting}
            onPressAvatar={home.openProfile}
            onPressNotification={handleTestNotification}
          />
        </View>

        {/* ── 2. Fake search box + saved places ── */}
        <HomeSearchEntry onPressSearch={home.openSearch} onSelectPlace={home.openSearchToPlace} />

        {/* ── 3. Service grid ── */}
        <HomeServiceGrid onNavigate={home.navigate} isDriverApproved={home.isDriverApproved} />

        {/* ── 4. Upcoming trip ── */}
        {upcomingTrip && <UpcomingTripCard trip={upcomingTrip} onPress={home.openUpcomingTrip} />}

        {/* ── 5. Pending actions ── */}
        {home.isPhoneUnverified && <PhoneVerificationBanner onPressVerify={home.openVerifyPhone} />}

        {/* ── 6. Frequent routes (fixed schedules with a saved route) ── */}
        <HomeFrequentRoutes schedules={home.frequentRoutes} onSelect={home.openFrequentRoute} />

        {/* ── 7. Recent searches ── */}
        <HomeRecentSearches recentSearches={home.recentSearches} onSelect={home.openRecentSearch} />

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
