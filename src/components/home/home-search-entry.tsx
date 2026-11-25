import React, { useCallback, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, View, Pressable } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Search } from '@/components/ui/solid-icons';
import { SAVED_PLACES, SavedPlace } from '@/constants/saved-places';
import { SavedPlaceChip } from './saved-place-chip';
import { Icon } from '@/components/ui/icon';
import { AssistantMark } from '@/components/assistant/assistant-mark';

interface Props {
  onPressSearch: () => void;
  onPressAssistant?: () => void;
  onSelectPlace: (place: SavedPlace) => void;
}

const searchPrompts = ['Bạn muốn đi đâu?', 'Đi sân bay', 'Đi làm sáng mai', 'Về quê cuối tuần'];

/**
 * Fake search box — a plain button, no input/autocomplete/map. The real form
 * lives on /search, so none of it loads until the user actually wants to search.
 */
export const HomeSearchEntry = React.memo(function HomeSearchEntry({
  onPressSearch,
  onPressAssistant,
  onSelectPlace,
}: Props) {
  const [promptIndex, setPromptIndex] = useState(0);
  const opacity = useRef(new Animated.Value(1)).current;

  useFocusEffect(
    useCallback(() => {
      let active = true;
      let preferenceChanged = false;
      let timer: ReturnType<typeof setInterval> | undefined;
      const updateMotion = (reduced: boolean) => {
        if (!active) return;
        clearInterval(timer);
        opacity.stopAnimation();
        opacity.setValue(1);
        setPromptIndex(0);
        if (reduced) return;
        timer = setInterval(() => {
          Animated.timing(opacity, { toValue: 0, duration: 140, useNativeDriver: true }).start(
            ({ finished }) => {
              if (!active || !finished) return;
              setPromptIndex((index) => (index + 1) % searchPrompts.length);
              Animated.timing(opacity, {
                toValue: 1,
                duration: 160,
                useNativeDriver: true,
              }).start();
            },
          );
        }, 1500);
      };
      const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (reduced) => {
        preferenceChanged = true;
        updateMotion(reduced);
      });
      void AccessibilityInfo.isReduceMotionEnabled()
        .then((reduced) => {
          if (!preferenceChanged) updateMotion(reduced);
        })
        .catch(() => {});
      return () => {
        active = false;
        subscription.remove();
        clearInterval(timer);
        opacity.stopAnimation();
      };
    }, [opacity]),
  );

  return (
    <View className="mx-5 -mt-8 bg-surface rounded-2xl p-3 border border-neutral-100 shadow-sm">
      <View className="flex-row items-center">
        <Pressable
          onPress={onPressSearch}
          className="min-w-0 flex-1 flex-row items-center rounded-full px-4 min-h-[46px] active:bg-surface-muted"
          accessibilityRole="search"
          accessibilityLabel="Bạn muốn đi đâu? Mở tìm chuyến"
        >
          <Icon icon={Search} size="md" tone="primary" />
          <Animated.Text
            className="ml-2.5 shrink text-[15px] font-semibold text-muted"
            style={{ opacity }}
          >
            {searchPrompts[promptIndex]}
          </Animated.Text>
        </Pressable>
        {onPressAssistant && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mở trợ lý AI"
            onPress={onPressAssistant}
            className="h-11 w-11 items-center justify-center rounded-full active:bg-surface-muted"
          >
            <AssistantMark />
          </Pressable>
        )}
      </View>

      {SAVED_PLACES.length > 0 && (
        <View className="flex-row mt-2.5">
          {SAVED_PLACES.map((place) => (
            <SavedPlaceChip key={place.id} place={place} onSelect={onSelectPlace} />
          ))}
        </View>
      )}
    </View>
  );
});
