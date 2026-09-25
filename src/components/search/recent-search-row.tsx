import React, { useCallback } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { History } from 'lucide-react-native';
import { RecentSearch } from '@/stores/use-search-store';
import { colors } from '@/theme/colors';

interface Props {
  recent: RecentSearch;
  onSelect: (recent: RecentSearch) => void;
}

export const RecentSearchRow = React.memo(function RecentSearchRow({ recent, onSelect }: Props) {
  const handlePress = useCallback(() => onSelect(recent), [onSelect, recent]);
  const route = `${recent.origin.label} → ${recent.destination.label}`;

  return (
    <TouchableOpacity
      onPress={handlePress}
      className="flex-row items-center py-2.5 active:bg-canvas"
      accessibilityRole="button"
      accessibilityLabel={`Tìm lại ${route}, ${recent.fixedTime}`}
    >
      <History size={16} color={colors.textMuted} />
      <Text className="flex-1 text-sm text-ink ml-2.5" numberOfLines={1}>
        {route}
      </Text>
      <Text className="text-xs text-muted ml-2">{recent.fixedTime}</Text>
    </TouchableOpacity>
  );
});
