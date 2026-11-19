import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { ENV } from '@/config/env';
import { authStorage } from '@/lib/storage';

const SUBSCRIBE =
  'subscription BookingChatChanged($bookingId: ID!) { bookingChatChanged(bookingId: $bookingId) }';
const ENROLLMENT_SUBSCRIBE =
  'subscription EnrollmentChatChanged($bookingId: ID!) { bookingChatChanged: enrollmentChatChanged(enrollmentId: $bookingId) }';
const MAX_RETRIES = 5;

export function useBookingChatUpdates(
  bookingId: string | undefined,
  onChange: () => void,
  enrollment = false,
) {
  const change = useRef(onChange);
  useEffect(() => {
    change.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!bookingId) return;
    let disposed = false;
    let socket: WebSocket | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    let generation = 0;
    let foreground = AppState.currentState === 'active';

    const stop = () => {
      generation++;
      clearTimeout(retry);
      const previous = socket;
      socket = undefined;
      previous?.close();
    };

    const connect = async () => {
      if (disposed || !foreground) return;
      const connection = ++generation;
      const token = await authStorage.getItem('routeshare_jwt_token').catch(() => null);
      if (!token || disposed || !foreground || connection !== generation) return;
      const ws = new WebSocket(ENV.GRAPHQL_ENDPOINT.replace(/^http/, 'ws'), 'graphql-transport-ws');
      socket = ws;
      ws.onopen = () => {
        if (socket === ws)
          ws.send(
            JSON.stringify({
              type: 'connection_init',
              payload: { authorization: `Bearer ${token}` },
            }),
          );
      };
      ws.onmessage = (event) => {
        if (socket !== ws || !foreground) return;
        try {
          const frame = JSON.parse(String(event.data));
          if (frame.type === 'connection_ack') {
            ws.send(
              JSON.stringify({
                id: 'booking-chat',
                type: 'subscribe',
                payload: {
                  query: enrollment ? ENROLLMENT_SUBSCRIBE : SUBSCRIBE,
                  variables: { bookingId },
                },
              }),
            );
          } else if (frame.type === 'next' && frame.payload?.data?.bookingChatChanged) {
            attempts = 0;
            change.current();
          } else if (frame.type === 'ping') {
            ws.send(JSON.stringify({ type: 'pong' }));
          } else if (frame.type === 'error' || frame.type === 'complete') {
            attempts = MAX_RETRIES;
            change.current();
            ws.close();
          }
        } catch {
          ws.close();
        }
      };
      ws.onclose = (event) => {
        if (socket !== ws) return;
        socket = undefined;
        if (
          !disposed &&
          foreground &&
          event.code !== 4403 &&
          event.code !== 4401 &&
          attempts < MAX_RETRIES
        ) {
          retry = setTimeout(() => void connect(), 1000 * 2 ** attempts++);
        }
      };
    };

    void connect();
    const subscription = AppState.addEventListener('change', (state) => {
      const active = state === 'active';
      if (active === foreground) return;
      foreground = active;
      if (active) {
        attempts = 0;
        change.current();
        void connect();
      } else {
        stop();
      }
    });
    return () => {
      disposed = true;
      subscription.remove();
      stop();
    };
  }, [bookingId, enrollment]);
}
