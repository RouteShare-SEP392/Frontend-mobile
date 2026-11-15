import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ErrorState } from '@/components/ui/states';

interface SelectedMarker {
  title?: string;
  detail?: string;
}

interface PassengerMarkerBannerProps {
  topOffset: number;
  selectedMarker?: SelectedMarker;
  onDismissMarker: () => void;
  hasError: boolean;
  onRetry: () => void;
  missingPoints: number;
}

export function PassengerMarkerBanner({
  topOffset,
  selectedMarker,
  onDismissMarker,
  hasError,
  onRetry,
  missingPoints,
}: PassengerMarkerBannerProps) {
  if (!selectedMarker && !hasError && missingPoints <= 0) return null;

  return (
    <View
      style={{ position: 'absolute', top: topOffset, left: 16, right: 16, zIndex: 20 }}
      className="bg-surface rounded-2xl p-3 shadow-md"
    >
      {selectedMarker ? (
        <>
          <View className="flex-row items-center justify-between">
            <Text className="font-bold text-ink flex-1">{selectedMarker.title}</Text>
            <Pressable
              accessibilityLabel="Đóng thông tin điểm khách"
              onPress={onDismissMarker}
              className="min-h-11 min-w-11 items-center justify-center"
            >
              <Text className="text-muted text-lg">×</Text>
            </Pressable>
          </View>
          <ScrollView style={{ maxHeight: 160 }}>
            <Text className="text-sm text-ink leading-5">{selectedMarker.detail}</Text>
          </ScrollView>
        </>
      ) : hasError ? (
        <ErrorState
          variant="inline"
          message="Chưa tải được điểm đón/trả của khách."
          onRetry={onRetry}
        />
      ) : (
        <Text className="text-sm text-muted">Một số điểm khách chưa có tọa độ trên bản đồ.</Text>
      )}
    </View>
  );
}
