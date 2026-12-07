import React from 'react';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/primitives';
import { useTripSearchStore } from '@/stores/use-search-store';

export default function BookingStatusRedirect() {
  const router = useRouter();
  return (
    <SafeAreaView className="flex-1 bg-canvas items-center justify-center px-6">
      <Card className="p-6 w-full rounded-3xl">
        <Text className="text-xl font-bold text-ink">Đặt chỗ trên chuyến phù hợp</Text>
        <Text className="text-muted mt-2">
          Vui lòng tìm chuyến và xem giá theo điểm đón, điểm trả trước khi gửi yêu cầu.
        </Text>
        <Button
          size="lg"
          fullWidth
          className="mt-5"
          accessibilityLabel="Tìm chuyến"
          onPress={() => {
            useTripSearchStore.getState().reset();
            router.replace('/search');
          }}
        >
          Tìm chuyến
        </Button>
      </Card>
    </SafeAreaView>
  );
}
