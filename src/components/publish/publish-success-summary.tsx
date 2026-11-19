import React from 'react';
import { Text, View } from 'react-native';
import { RouteMarker } from '@/components/common/route-marker';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/primitives';
import { Car, Clock, Users, Wallet } from '@/components/ui/solid-icons';
import type { LucideIcon } from 'lucide-react-native';

interface Props {
  originLabel?: string;
  destinationLabel?: string;
  departureLabel: string;
  seatsOffered: number;
  costPerKmLabel: string;
  plateNumber?: string;
}

function RouteStop({
  kind,
  label,
  last = false,
}: {
  kind: 'origin' | 'destination';
  label?: string;
  last?: boolean;
}) {
  return (
    <View className="flex-row">
      <View className="w-6 items-center">
        <RouteMarker kind={kind} smallDot={kind === 'origin'} compact surfaceColor="transparent" />
        {!last ? <View className="w-0.5 flex-1 bg-border my-1 min-h-3" /> : null}
      </View>
      <Text
        className={`flex-1 ml-2 text-sm font-semibold text-ink ${last ? '' : 'pb-3'}`}
        numberOfLines={2}
      >
        {label ?? 'Chưa có địa điểm'}
      </Text>
    </View>
  );
}

function Meta({ icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <View className="flex-row items-center w-1/2 py-1.5">
      <Icon icon={icon} size="sm" tone="muted" />
      <Text className="text-[13px] text-ink ml-1.5 font-medium flex-1" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

/** Route + key trip facts shown right after publishing, so the driver can double-check them. */
export function PublishSuccessSummary({
  originLabel,
  destinationLabel,
  departureLabel,
  seatsOffered,
  costPerKmLabel,
  plateNumber,
}: Props) {
  return (
    <Card className="mt-6">
      <RouteStop kind="origin" label={originLabel} />
      <RouteStop kind="destination" label={destinationLabel} last />
      <View className="h-px bg-border my-3" />
      <View className="flex-row flex-wrap">
        <Meta icon={Clock} label={departureLabel} />
        <Meta icon={Users} label={`${seatsOffered} ghế mời ghép`} />
        <Meta icon={Wallet} label={costPerKmLabel} />
        {plateNumber ? <Meta icon={Car} label={plateNumber} /> : null}
      </View>
    </Card>
  );
}
