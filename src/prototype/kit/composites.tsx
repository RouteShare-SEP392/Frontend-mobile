/** Composite blocks reused across prototype screens (trip cards, timelines, people rows). */
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import {
  ArrowRight,
  Footprints,
  MessageSquare,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { mapColors } from '@/theme/colors';
import { Avatar, Badge, Stars } from './primitives';
import { BOOKING_STATUS_LABEL, formatVnd, type BookingStatus, type MockTrip } from '../mock/data';

const STATUS_TONE: Record<
  BookingStatus,
  'brand' | 'warning' | 'success' | 'danger' | 'neutral' | 'info'
> = {
  PENDING: 'warning',
  CONFIRMED: 'brand',
  ON_BOARD: 'info',
  COMPLETED: 'success',
  CANCELLED: 'neutral',
  REJECTED: 'danger',
  EXPIRED: 'neutral',
  NO_SHOW: 'danger',
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return <Badge label={BOOKING_STATUS_LABEL[status]} tone={STATUS_TONE[status]} />;
}

/** Search-result style card: departure → arrival with price on the right (Trainline/Agoda pattern). */
export function TripCard({
  trip,
  onPress,
  footer,
}: {
  trip: MockTrip;
  onPress?: () => void;
  footer?: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      className="bg-surface rounded-2xl border border-neutral-100 mb-3 overflow-hidden"
    >
      <View className="p-4">
        <View className="flex-row items-start">
          <View className="flex-1">
            <View className="flex-row items-center">
              <Text className="text-xl font-bold text-ink">{trip.departAt}</Text>
              <Icon icon={ArrowRight} size="sm" tone="muted" style={{ marginHorizontal: 8 }} />
              <Text className="text-xl font-bold text-ink">{trip.arriveAt}</Text>
            </View>
            <Text className="text-sm text-muted mt-1" numberOfLines={1}>
              {trip.pickup} → {trip.dropoff}
            </Text>
          </View>
          <View className="items-end">
            <Text className="text-lg font-bold text-primary">{formatVnd(trip.price)}</Text>
            <Text className="text-[11px] text-muted">ước tính / ghế</Text>
          </View>
        </View>
        <View className="flex-row items-center mt-3">
          <Icon icon={Footprints} size="xs" tone="muted" />
          <Text className="text-xs text-muted ml-1 mr-3">Đi bộ {trip.walkMeters} m</Text>
          <Icon icon={Users} size="xs" tone="muted" />
          <Text className="text-xs text-muted ml-1 mr-3">Còn {trip.seatsLeft} ghế</Text>
          <Badge label={`Phù hợp ${trip.matchScore}%`} tone="accent" />
        </View>
      </View>
      <View className="flex-row items-center px-4 py-3 border-t border-neutral-100">
        <Avatar name={trip.driver} size={32} />
        <View className="flex-1 ml-2">
          <Text className="text-sm font-semibold text-ink">{trip.driver}</Text>
          <Text className="text-xs text-muted">{trip.vehicle}</Text>
        </View>
        <Icon icon={ShieldCheck} size="xs" tone="primary" />
        <Text className="text-xs font-semibold text-primary ml-1 mr-2">{trip.trustScore}</Text>
        <Stars value={trip.rating} size="xs" />
      </View>
      {footer}
    </Pressable>
  );
}

/** Vertical pickup → dropoff timeline with appointment times. */
export function RouteTimeline({
  points,
}: {
  points: { label: string; time?: string; kind: 'pickup' | 'dropoff' | 'rest' | 'origin' }[];
}) {
  const dot = {
    origin: mapColors.pickup,
    pickup: mapColors.pickup,
    dropoff: mapColors.dropoff,
    rest: mapColors.rest,
  };
  return (
    <View>
      {points.map((point, index) => (
        <View key={`${point.label}-${index}`} className="flex-row">
          <View className="items-center w-6">
            <View
              className="w-3 h-3 rounded-full mt-1.5"
              style={{ backgroundColor: dot[point.kind] }}
            />
            {index < points.length - 1 ? (
              <View className="w-0.5 flex-1 bg-neutral-200 my-1" />
            ) : null}
          </View>
          <View className="flex-1 flex-row pb-4 ml-2">
            <Text className="flex-1 text-[15px] text-ink">{point.label}</Text>
            {point.time ? (
              <Text className="text-sm font-semibold text-ink">{point.time}</Text>
            ) : null}
          </View>
        </View>
      ))}
    </View>
  );
}

/** Person row with chat/call shortcuts (talabat/Waymo driver card pattern). */
export function PersonRow({
  name,
  caption,
  rating,
  onChat,
  onCall,
}: {
  name: string;
  caption: string;
  rating?: number;
  onChat?: () => void;
  onCall?: () => void;
}) {
  return (
    <View className="flex-row items-center">
      <Avatar name={name} />
      <View className="flex-1 ml-3">
        <Text className="text-[15px] font-semibold text-ink">{name}</Text>
        <Text className="text-xs text-muted">{caption}</Text>
        {rating ? <Stars value={rating} size="xs" /> : null}
      </View>
      {onChat ? (
        <Pressable
          onPress={onChat}
          accessibilityRole="button"
          accessibilityLabel="Nhắn tin"
          className="w-11 h-11 rounded-full bg-primary-soft items-center justify-center ml-2"
        >
          <Icon icon={MessageSquare} size="md" tone="primary" />
        </Pressable>
      ) : null}
      {onCall ? (
        <Pressable
          onPress={onCall}
          accessibilityRole="button"
          accessibilityLabel="Gọi điện"
          className="w-11 h-11 rounded-full bg-primary-soft items-center justify-center ml-2"
        >
          <Icon icon={Phone} size="md" tone="primary" />
        </Pressable>
      ) : null}
    </View>
  );
}

/** Numbered progress for multi-step wizards (create trip, driver documents). */
export function StepProgress({
  step,
  total,
  label,
}: {
  step: number;
  total: number;
  label: string;
}) {
  return (
    <View className="mb-4">
      <View className="flex-row">
        {Array.from({ length: total }).map((_, index) => (
          <View
            key={index}
            className={`flex-1 h-1.5 rounded-full ${index < total - 1 ? 'mr-1' : ''} ${
              index < step ? 'bg-primary' : 'bg-neutral-200'
            }`}
          />
        ))}
      </View>
      <Text className="text-xs text-muted mt-2">
        Bước {step}/{total} · {label}
      </Text>
    </View>
  );
}
