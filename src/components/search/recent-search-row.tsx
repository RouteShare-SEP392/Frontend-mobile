import React, { useCallback } from 'react';
import { Text, Pressable } from 'react-native';
import { RotateCcw } from '@/components/ui/solid-icons';
import { RecentSearch } from '@/stores/use-search-store';
import { Icon } from '@/components/ui/icon';

interface Props {
  recent: RecentSearch;
  onSelect: (recent: RecentSearch) => void;
}

export const RecentSearchRow = React.memo(function RecentSearchRow({ recent, onSelect }: Props) {
  const handlePress = useCallback(() => onSelect(recent), [onSelect, recent]);
  const route = `${recent.origin.label} → ${recent.destination.label}`;

  return (
    <Pressable
      onPress={handlePress}
      className="flex-row items-center py-2.5 active:bg-surface-muted"
      accessibilityRole="button"
      accessibilityLabel={`Tìm lại ${route}, ${recent.fixedTime}`}
    >
      <Icon icon={RotateCcw} size="sm" tone="muted" />
      <Text className="flex-1 text-sm text-ink ml-2.5" numberOfLines={1}>
        {route}
      </Text>
      <Text className="text-xs text-muted ml-2">{recent.fixedTime}</Text>
    </Pressable>
  );
});
