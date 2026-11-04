import React, { useCallback, useEffect, useState } from 'react';
import { Animated, Pressable, Text } from 'react-native';
import { SosModal } from '@/components/sos/sos-modal';
import { useHoldToConfirm } from '@/hooks/use-hold-to-confirm';
import { useSosAlert } from '@/hooks/use-sos-alert';
import { useEmergencyContactsStore } from '@/stores/use-emergency-contacts-store';

const HOLD_MS = 3000;
const HINT_MS = 3000;

export function SosButton() {
  const recipientCount = useEmergencyContactsStore((s) => s.contacts.length);
  const [triggered, setTriggered] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const alert = useSosAlert(triggered, recipientCount);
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

  const label = triggered ? 'Đang SOS' : hold.holding || hint ? 'Giữ 3 giây' : 'SOS';
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={triggered ? 'Xem trạng thái SOS' : 'SOS'}
        accessibilityHint={triggered ? undefined : 'Nhấn giữ 3 giây để gửi cảnh báo khẩn cấp'}
        onPressIn={triggered ? undefined : hold.start}
        onPressOut={
          triggered
            ? undefined
            : () => {
                if (hold.release()) setHint(true);
              }
        }
        onPress={triggered ? () => setModalOpen(true) : undefined}
        className="min-h-11 min-w-14 px-3 my-1 rounded-full bg-red-600 items-center justify-center overflow-hidden"
      >
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            backgroundColor: '#7f1d1d',
            width: hold.progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
          }}
        />
        <Text className="text-white font-bold">{label}</Text>
      </Pressable>
      <SosModal
        visible={modalOpen}
        status={alert.status}
        recipientCount={recipientCount}
        secondsLeft={alert.secondsLeft}
        onRetry={alert.retry}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
