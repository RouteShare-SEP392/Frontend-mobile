import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
export function BookingCancelModal({
  busy,
  onClose,
  onConfirm,
}: {
  busy: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
}) {
  const [reason, setReason] = useState('');
  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!busy) onClose();
      }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-center bg-ink/40 px-5"
      >
        <View className="bg-surface rounded-3xl p-5 border border-border">
          <Text className="text-xl font-bold text-ink">Hủy đặt chỗ?</Text>
          <Text className="text-muted mt-2">Bạn có thể bổ sung lý do để tài xế hiểu rõ hơn.</Text>
          <TextInput
            accessibilityLabel="Lý do hủy không bắt buộc"
            value={reason}
            onChangeText={setReason}
            maxLength={200}
            multiline
            placeholder="Lý do (không bắt buộc)"
            className="border border-border rounded-xl p-3 mt-4 text-ink bg-surface-muted"
          />
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => void onConfirm(reason)}
            className="bg-danger min-h-11 justify-center items-center rounded-xl p-3 mt-4"
          >
            <Text className="text-on-primary font-bold">{busy ? 'Đang hủy…' : 'Hủy đặt chỗ'}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={onClose}
            className="min-h-11 items-center justify-center mt-2"
          >
            <Text className="text-primary font-semibold">Giữ lại</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
