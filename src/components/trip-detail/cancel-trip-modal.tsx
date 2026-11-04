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
import { TRUST_IMPACT_TEXT, tripCancelImpact, type TrustImpact } from '@/lib/trip-cancellation';

export interface CancelTripCounts {
  confirmedCount: number;
  pendingCount: number;
}

export function CancelTripModal({
  departureTime,
  counts,
  countsFailed,
  busy,
  error,
  onClose,
  onConfirm,
}: {
  departureTime: string;
  counts?: CancelTripCounts;
  countsFailed: boolean;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: (reason: string, impact: TrustImpact) => void;
}) {
  const [reason, setReason] = useState('');
  const [openedAt] = useState(Date.now);
  const impact = counts ? tripCancelImpact(departureTime, counts.confirmedCount, openedAt) : null;
  const canConfirm = !!impact && !!reason.trim() && !busy;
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
        className="flex-1 justify-center bg-black/40 px-5"
      >
        <View className="bg-white rounded-3xl p-5">
          <Text className="text-xl font-bold text-ink">Hủy chuyến?</Text>
          <Text className="text-xs font-semibold text-amber-700 bg-amber-50 rounded-lg p-2 mt-3">
            Bản mô phỏng: chuyến không bị hủy thật và khách không nhận được thông báo.
          </Text>
          {counts ? (
            <Text className="text-ink mt-3">
              Ảnh hưởng: {counts.confirmedCount} đặt chỗ đã xác nhận, {counts.pendingCount} yêu cầu
              đang chờ.
            </Text>
          ) : (
            <Text className="text-muted mt-3">
              {countsFailed
                ? 'Chưa tải được số khách. Hãy đóng rồi mở lại để thử lại.'
                : 'Đang tải số khách...'}
            </Text>
          )}
          {impact && <Text className="text-ink mt-2">{TRUST_IMPACT_TEXT[impact]}</Text>}
          <Text className="text-xs text-muted mt-2">
            Hủy quá 3 lần trong 30 ngày sẽ bị khóa tạo chuyến 7 ngày.
          </Text>
          <TextInput
            accessibilityLabel="Lý do hủy chuyến, bắt buộc"
            value={reason}
            onChangeText={setReason}
            editable={!busy}
            maxLength={200}
            multiline
            textAlignVertical="top"
            placeholder="Lý do hủy chuyến (bắt buộc)"
            className="border border-gray-200 rounded-xl p-3 min-h-20 mt-4 text-ink"
          />
          {error && (
            <Text accessibilityRole="alert" className="text-red-700 mt-3">
              {error}
            </Text>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !canConfirm }}
            disabled={!canConfirm}
            onPress={() => {
              if (impact) onConfirm(reason.trim(), impact);
            }}
            className="bg-red-600 min-h-11 justify-center items-center rounded-xl p-3 mt-4 disabled:opacity-40"
          >
            <Text className="text-white font-bold">{busy ? 'Đang kiểm tra…' : 'Xác nhận hủy'}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={onClose}
            className="min-h-11 items-center justify-center mt-2"
          >
            <Text className="text-brand-700 font-semibold">Giữ chuyến</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
