import React from 'react';
import { Text, View } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/primitives';
import { Phone, ShieldCheck, Star } from '@/components/ui/solid-icons';
import { ratingUnavailableLabel } from '@/lib/review-rules';
import type { PublishedTripDetail } from '@/hooks/use-published-trip-detail';
import { VehicleSummary } from '@/components/common/vehicle-summary';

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

      <View className="mt-4 pt-3 border-t border-neutral-100">
        <VehicleSummary
          type={trip?.vehicle?.vehicleType}
          label={trip?.vehicle ? `${trip.vehicle.make} ${trip.vehicle.model}` : null}
          plate={trip?.vehicle?.plateNumber}
          color={trip?.vehicle?.color}
          photoUrl={trip?.vehicle?.photoUrl}
        />
      </View>
    </Card>
  );
}
