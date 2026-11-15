import React, { useCallback, useEffect, useState } from 'react';
import { Animated, Pressable, Text } from 'react-native';
import { SosModal } from '@/components/sos/sos-modal';
import { useHoldToConfirm } from '@/hooks/use-hold-to-confirm';
import { semanticColors } from '@/theme/colors';

const HOLD_MS = 3000;
const HINT_MS = 3000;

export function SosButton() {
  const [triggered, setTriggered] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const confirm = useCallback(() => {
    setTriggered(true);
    setModalOpen(true);
  }, []);
  const hold = useHoldToConfirm(HOLD_MS, confirm);

  useEffect(() => {
    if (!hint) return;
    const timer = setTimeout(() => setHint(false), HINT_MS);
    return () => clearTimeout(timer);
  }, [hint]);

  const label = triggered ? 'Trợ giúp' : hold.holding || hint ? 'Giữ 3 giây' : 'SOS';
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={triggered ? 'Mở hỗ trợ khẩn cấp' : 'SOS'}
        accessibilityHint={triggered ? undefined : 'Nhấn giữ 3 giây để mở hỗ trợ khẩn cấp'}
        onPressIn={triggered ? undefined : hold.start}
        onPressOut={
          triggered
            ? undefined
            : () => {
                if (hold.release()) setHint(true);
              }
        }
        onPress={triggered ? () => setModalOpen(true) : undefined}
        className="min-h-11 min-w-14 px-3 my-1 rounded-full bg-danger items-center justify-center overflow-hidden"
      >
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            backgroundColor: semanticColors['danger-strong'],
            width: hold.progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
          }}
        />
        <Text className="text-on-primary font-bold">{label}</Text>
      </Pressable>
      <SosModal visible={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
