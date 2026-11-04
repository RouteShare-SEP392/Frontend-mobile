import React, { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { canCancelTrip, type TrustImpact } from '@/lib/trip-cancellation';
import { useMockTripCancellationsStore } from '@/stores/use-mock-trip-cancellations-store';
import { CancelTripModal, type CancelTripCounts } from './cancel-trip-modal';

export function DriverCancelTrip({
  tripId,
  status,
  departureTime,
  counts,
  refetchCounts,
  refetchStatus,
}: {
  tripId: string;
  status: string;
  departureTime: string;
  counts?: CancelTripCounts;
  refetchCounts: () => Promise<unknown>;
  refetchStatus: () => Promise<string | undefined>;
}) {
  const cancelTrip = useMockTripCancellationsStore((s) => s.cancelTrip);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [countsFailed, setCountsFailed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!canCancelTrip(status)) return null;

  const openModal = () => {
    setError(null);
    setCountsFailed(false);
    setOpen(true);
    void refetchCounts().catch(() => setCountsFailed(true));
  };

  const confirm = async (reason: string, impact: TrustImpact) => {
    if (!counts || busy) return;
    setBusy(true);
    setError(null);
    try {
      if (!canCancelTrip((await refetchStatus()) ?? '')) {
        setError('Chuyến đã bắt đầu hoặc kết thúc nên không thể hủy.');
        return;
      }
      cancelTrip(tripId, { reason, impact, ...counts });
      setOpen(false);
    } catch {
      setError('Chưa kiểm tra được trạng thái chuyến. Vui lòng thử lại.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={openModal}
        className="min-h-11 rounded-xl border border-red-200 bg-white p-3 items-center justify-center mb-3"
      >
        <Text className="text-red-700 font-bold">Hủy chuyến</Text>
      </Pressable>
      {open && (
        <CancelTripModal
          departureTime={departureTime}
          counts={counts}
          countsFailed={countsFailed}
          busy={busy}
          error={error}
          onClose={() => setOpen(false)}
          onConfirm={(reason, impact) => void confirm(reason, impact)}
        />
      )}
    </>
  );
}
