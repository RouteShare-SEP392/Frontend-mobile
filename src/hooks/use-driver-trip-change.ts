import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { useRef, useState } from 'react';
import { randomUUID } from 'expo-crypto';
import { useLazyQuery, useMutation } from '@apollo/client/react';
import {
  CHANGE_DRIVER_TRIP,
  PREVIEW_TRIP_CHANGE,
  type TripChangeInput,
  type TripChangePreview,
  type TripChangeResult,
} from '@/graphql/mutations/trip-change.mutations';
export function useDriverTripChange() {
  const [load, { loading: previewing }] = useLazyQuery<{ previewTripChange: TripChangePreview }>(
    PREVIEW_TRIP_CHANGE,
    { fetchPolicy: 'network-only' },
  );
  const [change, { loading: saving }] = useMutation<{ changeDriverTrip: TripChangeResult }>(
    CHANGE_DRIVER_TRIP,
  );
  const [preview, setPreview] = useState<TripChangePreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TripChangeResult | null>(null);
  const pending = useRef<TripChangeInput | null>(null);
  const key = useRef<{ fingerprint: string; key: string } | null>(null);
  const busy = useRef(false);
  async function requestPreview(input: TripChangeInput) {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    try {
      const response = await load({ variables: { input } });
      if (!response.data || response.error) throw new Error();
      pending.current = input;
      setPreview(response.data.previewTripChange);
    } catch (error) {
      if (CombinedGraphQLErrors.is(error)) {
        const cutoff = error.errors.find((e) =>
          e.message.startsWith('Chuyến đã đến hạn chỉnh sửa'),
        );
        if (cutoff) {
          setError(cutoff.message);
          return;
        }
      }
      setError(
        'Không thể xem thay đổi. Chuyến có thể đã đổi trạng thái hoặc lịch bị trùng. Tải lại để kiểm tra.',
      );
    } finally {
      busy.current = false;
    }
  }
  async function confirm(explanation?: string) {
    if (busy.current || !pending.current || !preview) return;
    busy.current = true;
    setError(null);
    const fingerprint = JSON.stringify([
      pending.current,
      preview.previewFingerprint,
      explanation ?? '',
    ]);
    if (key.current?.fingerprint !== fingerprint) key.current = { fingerprint, key: randomUUID() };
    try {
      const response = await change({
        variables: {
          input: {
            ...pending.current,
            previewFingerprint: preview.previewFingerprint,
            clientRequestId: key.current.key,
            confirmReplacement: preview.requiresReplacement,
            explanation,
          },
        },
      });
      if (!response.data) throw new Error();
      setResult(response.data.changeDriverTrip);
      setPreview(null);
    } catch (error) {
      if (CombinedGraphQLErrors.is(error)) {
        const cutoff = error.errors.find((e) =>
          e.message.startsWith('Chuyến đã đến hạn chỉnh sửa'),
        );
        if (cutoff) {
          setError(cutoff.message);
          return;
        }
      }
      setError('Chưa cập nhật được. Thử lại với cùng yêu cầu hoặc tải lại nếu lịch đã thay đổi.');
    } finally {
      busy.current = false;
    }
  }
  return {
    requestPreview,
    confirm,
    preview,
    result,
    error,
    loading: previewing || saving,
    dismiss: () => {
      if (!busy.current) setPreview(null);
    },
  };
}
