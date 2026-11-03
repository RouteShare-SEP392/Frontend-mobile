import { useCallback, useEffect, useRef, useState } from 'react';
import { mockSendSosSms } from '@/mocks/sos-mock';

const SEND_ATTEMPTS = 3;
const RECORDING_SECONDS = 30;

export type SosSmsStatus = 'sending' | 'sent' | 'failed' | 'no-contacts';

export function useSosAlert(active: boolean, recipientCount: number, send = mockSendSosSms) {
  const [delivery, setDelivery] = useState<'sending' | 'sent' | 'failed'>('sending');
  const [secondsLeft, setSecondsLeft] = useState(RECORDING_SECONDS);
  const started = useRef(false);
  const mounted = useRef(true);

  const deliver = useCallback(async () => {
    for (let attempt = 0; attempt < SEND_ATTEMPTS; attempt++) {
      try {
        await send();
        if (mounted.current) setDelivery('sent');
        return;
      } catch {
        // Retried below; the 113 button stays available meanwhile.
      }
    }
    if (mounted.current) setDelivery('failed');
  }, [send]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!active || started.current || recipientCount === 0) return;
    started.current = true;
    void deliver();
  }, [active, deliver, recipientCount]);

  const recording = active && secondsLeft > 0;
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [recording]);

  const retry = useCallback(() => {
    setDelivery('sending');
    void deliver();
  }, [deliver]);

  const status: SosSmsStatus = recipientCount === 0 ? 'no-contacts' : delivery;
  return { status, secondsLeft, retry };
}
