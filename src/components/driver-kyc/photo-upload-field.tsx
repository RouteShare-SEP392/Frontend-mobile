import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { CloudUpload } from 'lucide-react-native';
import { Camera } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';

interface Props {
  label: string;
  uri?: string | null;
  onPress: () => void;
  disabled?: boolean;
  /** Approved documents can't be changed. */
  locked?: boolean;
  height?: number;
}

export function PhotoUploadField({ label, uri, onPress, disabled, locked, height = 96 }: Props) {
  return (
    <View className="flex-1">
      <Text className="text-xs font-semibold text-muted mb-1.5">{label}</Text>
      {uri ? (
        <View className="relative">
          <Image
            source={{ uri }}
            style={{ height }}
            className="w-full rounded-xl bg-surface-muted border border-border"
            resizeMode="cover"
          />
          {!locked && (
            <TouchableOpacity
              onPress={onPress}
              disabled={disabled}
              style={{ backgroundColor: 'rgba(0, 0, 0, 0.65)' }}
              className="absolute bottom-1 right-1 px-2 py-1 rounded-md flex-row items-center"
              accessibilityRole="button"
              accessibilityLabel={`Đổi ${label.toLowerCase()}`}
            >
              <Icon icon={Camera} size="xs" tone="on-primary" />
              <Text className="text-[10px] text-white ml-1 font-semibold">Đổi ảnh</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <TouchableOpacity
          onPress={onPress}
          disabled={disabled}
          style={{ height }}
          className="w-full rounded-xl border border-dashed border-border-strong bg-canvas items-center justify-center active:bg-surface-muted"
          accessibilityRole="button"
          accessibilityLabel={`Tải ${label.toLowerCase()}`}
        >
          <Icon icon={CloudUpload} size="lg" tone="subtle" />
          <Text className="text-[11px] text-muted mt-1 font-medium">Tải ảnh lên</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
