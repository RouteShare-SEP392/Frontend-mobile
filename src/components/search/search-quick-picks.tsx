import React from 'react';
import { View, Text } from 'react-native';
import { RecentSearch } from '@/stores/use-search-store';
import { FixedSchedule } from '@/stores/use-fixed-schedules-store';
import { RecentSearchRow } from './recent-search-row';
import { FixedScheduleRow } from './fixed-schedule-row';

interface Props {
  recentSearches: RecentSearch[];
  fixedSchedules: FixedSchedule[];
  onSelectRecent: (recent: RecentSearch) => void;
  onSelectSchedule: (schedule: FixedSchedule) => void;
}

const MAX_SCHEDULES = 3;

/** "Tìm gần đây" + "Lịch cố định của bạn" — tapping one fills the form above. */
export const SearchQuickPicks = React.memo(function SearchQuickPicks({
  recentSearches,
  fixedSchedules,
  onSelectRecent,
  onSelectSchedule,
}: Props) {
  if (recentSearches.length === 0 && fixedSchedules.length === 0) return null;

  return (
    <View className="mt-6 mb-8 px-5 pt-5 border-t border-neutral-100">
      {recentSearches.length > 0 && (
        <View className="mb-4">
          <Text className="text-xs uppercase font-bold text-muted tracking-wider mb-1">
            Tìm gần đây
          </Text>
          {recentSearches.map((recent) => (
            <RecentSearchRow key={recent.id} recent={recent} onSelect={onSelectRecent} />
          ))}
        </View>
      )}

      {fixedSchedules.length > 0 && (
        <View>
          <Text className="text-xs uppercase font-bold text-muted tracking-wider mb-1">
            Lịch cố định của bạn
          </Text>
          {fixedSchedules.slice(0, MAX_SCHEDULES).map((schedule) => (
            <FixedScheduleRow key={schedule.id} schedule={schedule} onSelect={onSelectSchedule} />
          ))}
        </View>
      )}
    </View>
  );
});
