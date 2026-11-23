import React from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import { CloudUpload } from 'lucide-react-native';
import { Camera } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';

/** ID-1 card proportions (CCCD, GPLX, cà-vẹt). */
const CARD_ASPECT = 1.586;

interface Props {
  label: string;
  uri?: string | null;
  onPress: () => void;
  disabled?: boolean;
  /** Approved documents can't be changed. */
  locked?: boolean;
  height?: number;
  /** Full-width frame in ID-card proportions with corner guides. */
  card?: boolean;
}

function Corners() {
  const base = 'absolute w-6 h-6 border-primary';
  return (
    <>
      <View className={`${base} top-3 left-3 border-t-2 border-l-2 rounded-tl-lg`} />
      <View className={`${base} top-3 right-3 border-t-2 border-r-2 rounded-tr-lg`} />
      <View className={`${base} bottom-3 left-3 border-b-2 border-l-2 rounded-bl-lg`} />
      <View className={`${base} bottom-3 right-3 border-b-2 border-r-2 rounded-br-lg`} />
    </>
  );
}

export function PhotoUploadField({
  label,
  uri,
  onPress,
  disabled,
  locked,
  height = 96,
  card = false,
}: Props) {
  const size = card ? { aspectRatio: CARD_ASPECT } : { height };
  return (
    <View className="w-full">
      <Text className="text-sm font-semibold text-ink mb-2">{label}</Text>
      {uri ? (
        <View
          className="relative w-full overflow-hidden rounded-xl border border-border bg-surface-muted"
          style={size}
        >
          <Image
            source={{ uri }}
            style={{ width: '100%', height: '100%' }}
            resizeMode={card ? 'contain' : 'cover'}
          />
          {!locked && (
            <Pressable
              onPress={onPress}
              disabled={disabled}
              hitSlop={8}
              style={{ backgroundColor: 'rgba(0, 0, 0, 0.65)' }}
              className="absolute bottom-2 right-2 px-3 py-1.5 rounded-lg flex-row items-center"
              accessibilityRole="button"
              accessibilityLabel={`Đổi ${label.toLowerCase()}`}
            >
              <Icon icon={Camera} size="sm" tone="on-primary" />
              <Text className="text-xs text-on-primary ml-1.5 font-semibold">Đổi ảnh</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <Pressable
          onPress={onPress}
          disabled={disabled}
          style={size}
          className={`w-full rounded-xl items-center justify-center active:bg-surface-muted ${
            card
              ? 'bg-surface border border-border'
              : 'border border-dashed border-border-strong bg-surface'
          }`}
          accessibilityRole="button"
          accessibilityLabel={`Tải ${label.toLowerCase()}`}
        >
          {card && <Corners />}
          <Icon icon={card ? Camera : CloudUpload} size="lg" tone={card ? 'primary' : 'subtle'} />
          <Text className="text-sm text-muted mt-1 font-medium">Tải ảnh lên</Text>
        </Pressable>
      )}
    </View>
  );
}
