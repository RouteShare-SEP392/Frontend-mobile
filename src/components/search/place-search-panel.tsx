import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
  type ListRenderItem,
} from 'react-native';
import type { MapLocation } from '@/constants/map-locations';
import type { LocationOptionIcon, LocationPickerRow } from '@/hooks/use-location-search';
import { UberGlyph, type UberGlyphName } from '@/components/ui/uber-glyph';
import { colors } from '@/theme/colors';

type Option = Extract<LocationPickerRow, { type: 'option' }>;
type Tab = 'recent' | 'saved';

interface Props {
  rows: LocationPickerRow[];
  query: string;
  loading: boolean;
  isTyping: boolean;
  isPartialQuery: boolean;
  errorMessage?: string | null;
  onSelect: (location: MapLocation, placeId?: string) => void;
  onOpenMap: () => void;
}

const ROW_GLYPH: Record<LocationOptionIcon, UberGlyphName> = {
  home: 'home',
  work: 'briefcase',
  recent: 'history',
  place: 'pin',
};

/** Split the picker rows (header, option, option, header, …) into their sections. */
function sections(rows: LocationPickerRow[]) {
  const out: Record<string, Option[]> = {};
  let current = '';
  for (const row of rows) {
    if (row.type === 'header') current = row.key;
    else (out[current] ??= []).push(row);
  }
  return out;
}

/** Bold the part of the title that matches what the user typed (Grab-style). */
function Highlighted({ title, query }: { title: string; query: string }) {
  const q = query.trim().toLocaleLowerCase('vi');
  const at = q ? title.toLocaleLowerCase('vi').indexOf(q) : -1;
  if (at < 0) {
    return (
      <Text className="text-[15px] font-semibold text-ink" numberOfLines={1}>
        {title}
      </Text>
    );
  }
  return (
    <Text className="text-[15px] text-ink" numberOfLines={1}>
      {title.slice(0, at)}
      <Text className="font-bold">{title.slice(at, at + q.length)}</Text>
      {title.slice(at + q.length)}
    </Text>
  );
}

const PlaceRow = React.memo(function PlaceRow({
  row,
  query,
  onSelect,
}: {
  row: Option;
  query: string;
  onSelect: Props['onSelect'];
}) {
  const press = useCallback(() => onSelect(row.location, row.placeId), [onSelect, row]);
  return (
    <Pressable
      onPress={press}
      className="flex-row px-4 py-3.5 border-b border-neutral-100 active:bg-surface-muted"
      accessibilityRole="button"
      accessibilityLabel={row.subtitle ? `${row.title}, ${row.subtitle}` : row.title}
    >
      <View className="w-7 pt-0.5">
        <UberGlyph name={ROW_GLYPH[row.icon]} size={20} tone="primary-strong" />
      </View>
      <View className="flex-1 ml-1">
        <Highlighted title={row.title} query={query} />
        {row.subtitle ? (
          <Text className="text-[13px] text-muted mt-0.5" numberOfLines={2}>
            {row.subtitle}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
});

/**
 * Grab-style place picker body: "Gần đây / Đã lưu" tabs before typing, live
 * suggestions with the match in bold while typing, and a floating
 * "Chọn trên bản đồ" pill.
 */
export function PlaceSearchPanel(p: Props) {
  const grouped = useMemo(() => sections(p.rows), [p.rows]);
  const recent = grouped.recent ?? [];
  const saved = grouped.saved ?? [];
  const [tab, setTab] = useState<Tab>(recent.length > 0 ? 'recent' : 'saved');

  const data: Option[] = p.isTyping
    ? p.rows.filter((r): r is Option => r.type === 'option')
    : tab === 'recent'
      ? recent
      : saved;

  const renderItem = useCallback<ListRenderItem<Option>>(
    ({ item }) => <PlaceRow row={item} query={p.isTyping ? p.query : ''} onSelect={p.onSelect} />,
    [p.isTyping, p.query, p.onSelect],
  );

  const tabs = (
    <View className="flex-row px-4 pt-2 pb-2 gap-2">
      {(
        [
          ['recent', 'Gần đây'],
          ['saved', 'Đã lưu'],
        ] as const
      ).map(([key, label]) => {
        const on = tab === key;
        return (
          <Pressable
            key={key}
            onPress={() => setTab(key)}
            className={`px-4 h-9 rounded-full items-center justify-center ${on ? 'bg-primary-soft' : ''}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
          >
            <Text
              className={`text-sm ${on ? 'font-bold text-primary-strong' : 'font-medium text-muted'}`}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  const empty = p.errorMessage ? (
    <Text className="px-5 py-8 text-sm text-danger-strong text-center">{p.errorMessage}</Text>
  ) : p.isPartialQuery ? (
    <Text className="px-5 py-8 text-sm text-muted text-center">
      Nhập ít nhất 3 ký tự để tìm địa chỉ
    </Text>
  ) : p.isTyping ? (
    p.loading ? null : (
      <Text className="px-5 py-8 text-sm text-muted text-center">Không tìm thấy địa chỉ</Text>
    )
  ) : (
    <View className="items-center px-8 py-10">
      <View className="w-16 h-16 rounded-full bg-primary-soft items-center justify-center mb-3">
        <UberGlyph name={tab === 'recent' ? 'history' : 'star'} size={30} tone="primary" />
      </View>
      <Text className="text-[15px] font-bold text-ink">
        {tab === 'recent' ? 'Chưa có địa điểm gần đây' : 'Chưa có địa điểm đã lưu'}
      </Text>
      <Text className="text-[13px] text-muted text-center mt-1">
        {tab === 'recent'
          ? 'Tìm chuyến một lần để lần sau chọn lại nhanh hơn.'
          : 'Lưu Nhà, Công ty để đặt chuyến chỉ với một chạm.'}
      </Text>
    </View>
  );

  return (
    <View className="flex-1 bg-surface">
      <FlatList
        data={data}
        keyExtractor={(row) => row.key}
        renderItem={renderItem}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <>
            {!p.isTyping && tabs}
            {p.loading && (
              <View className="py-3 items-center">
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            )}
          </>
        }
        ListEmptyComponent={empty ?? undefined}
        contentContainerStyle={{ paddingBottom: 96 }}
      />

      <View className="absolute bottom-6 left-0 right-0 items-center" pointerEvents="box-none">
        <Pressable
          onPress={p.onOpenMap}
          className="flex-row items-center h-10 px-4 rounded-full bg-surface border border-neutral-100 shadow-md active:bg-surface-muted"
          accessibilityRole="button"
          accessibilityLabel="Chọn trên bản đồ"
        >
          <UberGlyph name="map" size={16} tone="ink" />
          <Text className="ml-2 text-sm font-semibold text-ink">Chọn trên bản đồ</Text>
        </Pressable>
      </View>
    </View>
  );
}
