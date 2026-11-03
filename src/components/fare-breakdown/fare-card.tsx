import React from 'react';
import { Text, View } from 'react-native';

export function FareCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="bg-white rounded-2xl p-4 mb-3 border border-gray-100">
      <Text className="text-base font-bold text-ink mb-2">{title}</Text>
      {children}
    </View>
  );
}

export function FareLine({
  label,
  detail,
  value,
  strong = false,
}: {
  label: string;
  detail?: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <View className="flex-row items-start justify-between gap-3 py-1.5">
      <View className="flex-1">
        <Text className={strong ? 'text-ink font-bold' : 'text-ink text-sm'}>{label}</Text>
        {!!detail && <Text className="text-muted text-xs mt-0.5">{detail}</Text>}
      </View>
      <Text className={strong ? 'text-ink font-bold' : 'text-ink text-sm'}>{value}</Text>
    </View>
  );
}
