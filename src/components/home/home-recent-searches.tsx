import React from 'react';
import { View, Text } from 'react-native';
import { RecentSearch } from '@/stores/use-search-store';
import { RecentSearchRow } from '@/components/search/recent-search-row';

interface Props {
  recentSearches: RecentSearch[];
  onSelect: (recent: RecentSearch) => void;
}

export const HomeRecentSearches = React.memo(function HomeRecentSearches({
  recentSearches,
  onSelect,
}: Props) {
  if (recentSearches.length === 0) return null;

  return (
    <View className="mx-5 mt-4 bg-white rounded-3xl px-4 py-3 border border-gray-100">
      <Text className="text-[11px] uppercase font-bold text-gray-400 tracking-wider mb-0.5">
        Đi gần đây
      </Text>
      {recentSearches.map((recent) => (
        <RecentSearchRow key={recent.id} recent={recent} onSelect={onSelect} />
      ))}
    </View>
  );
});
