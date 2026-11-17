import React from 'react';
import { Platform, Pressable, Text, TextInput, View } from 'react-native';
import { ArrowLeft, X } from 'lucide-react-native';
import type { MapLocation } from '@/constants/map-locations';
import type { LocationTarget } from '@/hooks/use-location-search';
import { Icon } from '@/components/ui/icon';
import { UberGlyph } from '@/components/ui/uber-glyph';
import { colors } from '@/theme/colors';

interface Props {
  origin: MapLocation | null;
  destination: MapLocation | null;
  editingTarget: LocationTarget;
  query: string;
  onChangeQuery: (text: string) => void;
  onEditOrigin: () => void;
  onEditDestination: () => void;
  onBack: () => void;
}

interface FieldProps {
  active: boolean;
  value: string | undefined;
  placeholder: string;
  label: string;
  query: string;
  onChangeQuery: (text: string) => void;
  onPress: () => void;
}

// The coloured ring already marks focus; drop the browser's default outline on web.
const WEB_NO_OUTLINE =
  Platform.OS === 'web' ? ({ outlineWidth: 0, outlineStyle: 'none' } as object) : undefined;

function Field({ active, value, placeholder, label, query, onChangeQuery, onPress }: FieldProps) {
  if (active) {
    return (
      <View className="flex-row items-center min-h-[44px] rounded-xl border-2 border-primary bg-surface pl-3 pr-1">
        <TextInput
          value={query}
          onChangeText={onChangeQuery}
          placeholder={placeholder}
          placeholderTextColor={colors.textSubtle}
          autoFocus
          returnKeyType="search"
          accessibilityLabel={label}
          className="flex-1 text-[15px] font-medium text-ink py-2"
          style={WEB_NO_OUTLINE}
        />
        {query.length > 0 && (
          <Pressable
            onPress={() => onChangeQuery('')}
            hitSlop={8}
            className="w-8 h-8 items-center justify-center"
            accessibilityRole="button"
            accessibilityLabel="Xóa nội dung"
          >
            <View className="w-5 h-5 rounded-full bg-neutral-400 items-center justify-center">
              <Icon icon={X} size="xs" tone="on-primary" strokeWidth={3} />
            </View>
          </Pressable>
        )}
      </View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      className="justify-center min-h-[44px] rounded-xl border border-border bg-surface px-3 active:bg-surface-muted"
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}: ${value}` : label}
    >
      <Text
        className={`text-[15px] ${value ? 'text-ink font-medium' : 'text-subtle'}`}
        numberOfLines={1}
      >
        {value ?? placeholder}
      </Text>
    </Pressable>
  );
}

/**
 * Grab-style route editor: back arrow, stacked pickup/destination boxes joined
 * by a dotted connector. The box being edited is an input with a green ring.
 */
export function RouteSearchHeader(p: Props) {
  return (
    <View className="flex-row items-start bg-surface px-2 pt-1 pb-3">
      <Pressable
        onPress={p.onBack}
        className="w-11 h-11 items-center justify-center rounded-full active:bg-surface-muted"
        accessibilityRole="button"
        accessibilityLabel="Quay lại"
      >
        <Icon icon={ArrowLeft} size="lg" tone="ink" />
      </Pressable>

      <View className="w-7 items-center gap-2 relative">
        <View
          pointerEvents="none"
          className="absolute top-[33px] bottom-[33px] items-center justify-between"
        >
          {[0, 1, 2].map((i) => (
            <View key={i} className="w-[3.5px] h-[3.5px] rounded-full bg-subtle" />
          ))}
        </View>
        <View className="h-11 items-center justify-center">
          <View className="w-3.5 h-3.5 rounded-full bg-map-pickup border-[3px] border-primary-soft" />
        </View>
        <View className="h-11 items-center justify-center">
          <UberGlyph name="pin" size={18} tone="map-dropoff" />
        </View>
      </View>

      <View className="flex-1 ml-1 mr-2 gap-2">
        <Field
          active={p.editingTarget === 'origin'}
          value={p.origin?.label}
          placeholder="Bạn đón ở đâu?"
          label="Điểm đón"
          query={p.query}
          onChangeQuery={p.onChangeQuery}
          onPress={p.onEditOrigin}
        />
        <Field
          active={p.editingTarget === 'destination'}
          value={p.destination?.label}
          placeholder="Bạn muốn đi đâu?"
          label="Điểm đến"
          query={p.query}
          onChangeQuery={p.onChangeQuery}
          onPress={p.onEditDestination}
        />
      </View>
    </View>
  );
}
