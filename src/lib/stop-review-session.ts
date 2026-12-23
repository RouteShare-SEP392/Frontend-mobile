import type { BookingPreviewApi } from '@/types/booking-api';
let counter = 0;
const listeners = new Map<string, (preview: BookingPreviewApi) => void>();
export function newStopSession() {
  return String(++counter);
}
export function subscribeToStopReview(
  session: string,
  listener: (preview: BookingPreviewApi) => void,
) {
  listeners.set(session, listener);
  return () => {
    listeners.delete(session);
  };
}
export function shareStopReview(session: string, preview: BookingPreviewApi) {
  listeners.get(session)?.(preview);
}
