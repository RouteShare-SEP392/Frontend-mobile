import React, { useMemo, useState } from 'react';
import { Pressable, SectionList, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronRight } from 'lucide-react-native';
import { Search } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';
import { colors } from '@/theme/colors';
import { MockBanner } from '@/prototype/kit/layout';
import { Badge } from '@/prototype/kit/primitives';
import { FLOWS, PROTOTYPE_REGISTRY, type PrototypeEntry } from '@/prototype/registry';
import type { PrototypeScreenId } from '@/prototype/navigation';

type Row = PrototypeEntry & { id: PrototypeScreenId };

/** Catalog of every prototype screen, grouped by main flow (RouteShare_Screen_List.md). */
export default function PrototypeCatalog() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');

  const sections = useMemo(() => {
    const rows = (Object.entries(PROTOTYPE_REGISTRY) as [PrototypeScreenId, PrototypeEntry][]).map(
      ([id, entry]): Row => ({ ...entry, id }),
    );
    const needle = query.trim().toLowerCase();
    return FLOWS.map((flow) => ({
      title: flow,
      data: rows.filter(
        (row) =>
          row.flow === flow &&
          (!needle || `${row.ref} ${row.title} ${row.id}`.toLowerCase().includes(needle)),
      ),
    })).filter((section) => section.data.length > 0);
  }, [query]);

  const total = Object.keys(PROTOTYPE_REGISTRY).length;

  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top }}>
      <MockBanner />
      <View className="bg-surface px-4 pt-3 pb-3 border-b border-neutral-100">
        <Text className="text-xl font-bold text-ink">RouteShare UI Prototype</Text>
        <Text className="text-xs text-muted mt-0.5">{total} màn hình · tham khảo UI từ Mobbin</Text>
        <View className="flex-row items-center bg-neutral-100 rounded-xl px-3 mt-3 min-h-[44px]">
          <Icon icon={Search} size="md" tone="muted" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Tìm theo tên, mã #7 hoặc B5"
            placeholderTextColor={colors.textSubtle}
            className="flex-1 ml-2 text-[15px] text-ink"
            accessibilityLabel="Tìm màn hình"
          />
        </View>
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        renderSectionHeader={({ section }) => (
          <Text className="text-xs font-bold text-muted uppercase px-4 pt-5 pb-2 bg-canvas">
            {section.title} · {section.data.length}
          </Text>
        )}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/prototype/${item.id}`)}
            accessibilityRole="button"
            className="flex-row items-center bg-surface px-4 min-h-[52px] border-b border-neutral-100"
          >
            <Text className="w-10 text-xs font-bold text-primary">{item.ref}</Text>
            <Text className="flex-1 text-[15px] text-ink">{item.title}</Text>
            {item.kind === 'Modal' ? <Badge label="Modal" tone="info" /> : null}
            <Icon icon={ChevronRight} size="md" tone="subtle" />
          </Pressable>
        )}
      />
    </View>
  );
}
