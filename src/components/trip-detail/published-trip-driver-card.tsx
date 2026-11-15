import React from 'react';
import { Text, View } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/primitives';
import { Car, Phone, ShieldCheck, Star } from '@/components/ui/solid-icons';
import { ratingUnavailableLabel } from '@/lib/review-rules';
import type { PublishedTripDetail } from '@/hooks/use-published-trip-detail';

interface PublishedTripDriverCardProps {
  trip?: PublishedTripDetail;
  driverRating?: string | null;
}

export function PublishedTripDriverCard({ trip, driverRating }: PublishedTripDriverCardProps) {
  return (
    <Card className="p-5 mb-3">
      <View className="flex-row items-center">
        <View className="w-12 h-12 rounded-full bg-primary-soft items-center justify-center mr-3.5">
          <Text className="text-primary font-bold text-lg">
            {trip?.driver?.fullName ? trip.driver.fullName.charAt(0).toUpperCase() : 'TX'}
          </Text>
        </View>

        <View className="flex-1">
          <View className="flex-row items-center">
            <Text className="text-base font-bold text-ink mr-1.5" numberOfLines={1}>
              {trip?.driver?.fullName || 'Tài xế'}
            </Text>
            <Icon icon={ShieldCheck} size="sm" tone="primary" />
          </View>

          <View className="flex-row items-center mt-0.5">
            {driverRating ? (
              <>
                <Icon icon={Star} size="xs" tone="star" filled />
                <Text className="text-xs font-bold text-ink ml-1">{driverRating}</Text>
                <Text className="text-xs text-muted ml-1">
                  · {trip?.driver?.reviewCountAsDriver} đánh giá
                </Text>
              </>
            ) : (
              <Text className="text-xs text-muted">
                {ratingUnavailableLabel(trip?.driver?.reviewCountAsDriver)}
              </Text>
            )}
          </View>

          {trip?.driver?.phone ? (
            <View className="flex-row items-center mt-1">
              <Icon icon={Phone} size="xs" tone="primary" />
              <Text className="text-xs font-semibold text-primary ml-1.5">{trip.driver.phone}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View className="flex-row items-center justify-between mt-4 pt-3 border-t border-neutral-100">
        <View className="flex-row items-center flex-1 mr-2">
          <Icon icon={Car} size="sm" tone="muted" />
          <Text className="text-xs font-semibold text-ink ml-2" numberOfLines={1}>
            {trip?.vehicle ? `${trip.vehicle.make} ${trip.vehicle.model}` : 'Chưa có thông tin xe'}
          </Text>
        </View>

        {trip?.vehicle?.plateNumber ? (
          <View className="bg-primary-soft px-2.5 py-1 rounded-lg border border-primary-border">
            <Text className="text-xs font-mono font-bold text-primary-strong">
              {trip.vehicle.plateNumber}
            </Text>
          </View>
        ) : null}
      </View>
    </Card>
  );
}
