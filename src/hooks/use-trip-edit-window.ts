import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

// Separate selection keeps ordinary publishing queries and their cache contract unchanged.
const TRIP_EDIT_POLICY = gql`
  query TripEditPolicy {
    appSettings {
      tripEditCutoffMinutes
    }
  }
`;

export function useTripEditWindow(trip?: { departureTime: string; status: string }) {
  const policy = useQuery<{ appSettings: { tripEditCutoffMinutes: number } }>(TRIP_EDIT_POLICY, {
    skip: !trip,
    fetchPolicy: 'cache-and-network',
  });
  const [now, setNow] = useState(Date.now);
  const minutes = policy.data?.appSettings?.tripEditCutoffMinutes;
  const ready =
    typeof minutes === 'number' && Number.isInteger(minutes) && minutes >= 0 && !policy.error;
  const deadline = trip && ready ? Date.parse(trip.departureTime) - minutes * 60000 : NaN;
  useEffect(() => {
    if (!Number.isFinite(deadline)) return;
    const remaining = deadline - Date.now();
    const timer = setTimeout(
      () => setNow(Date.now()),
      Math.max(0, Math.min(remaining, 2147483647)),
    );
    return () => clearTimeout(timer);
  }, [deadline]);
  const refetch = policy.refetch;
  const enabled = Boolean(trip);
  useEffect(() => {
    if (!enabled) return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setNow(Date.now());
        void refetch().catch(() => undefined);
      }
    });
    return () => sub.remove();
  }, [enabled, refetch]);
  const blocked =
    !ready || !Number.isFinite(deadline) || now >= deadline || trip?.status !== 'PUBLISHED';
  const message = !ready
    ? !trip || policy.loading
      ? 'Đang kiểm tra quyền chỉnh sửa…'
      : 'Không thể kiểm tra hạn chỉnh sửa. Vui lòng thử lại.'
    : trip?.status !== 'PUBLISHED'
      ? 'Chỉ chỉnh sửa chuyến chưa bắt đầu.'
      : `Chuyến đã đến hạn chỉnh sửa (${minutes} phút trước giờ khởi hành). Nếu không thể thực hiện chuyến, bạn có thể hủy chuyến và thông báo cho khách.`;
  return {
    blocked,
    message,
    retry: () => {
      void refetch().catch(() => undefined);
    },
  };
}
