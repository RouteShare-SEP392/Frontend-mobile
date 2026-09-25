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
    <View className="mx-5 mt-4 mb-8 bg-white rounded-3xl px-4 py-3 border border-gray-100">
      {recentSearches.length > 0 && (
        <View className="mb-1">
          <Text className="text-[11px] uppercase font-bold text-gray-400 tracking-wider mb-0.5">
            Tìm gần đây
          </Text>
          {recentSearches.map((recent) => (
            <RecentSearchRow key={recent.id} recent={recent} onSelect={onSelectRecent} />
          ))}
        </View>
      )}

      {fixedSchedules.length > 0 && (
        <View>
          <Text className="text-[11px] uppercase font-bold text-gray-400 tracking-wider mt-1 mb-0.5">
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
