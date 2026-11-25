import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, PermissionsAndroid, Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';

type DictationModule = {
  start(): Promise<{ status: string; text?: string }>;
  stop(): Promise<void>;
  cancel(): Promise<void>;
  addListener(name: 'onDictationProcessing', listener: () => void): { remove(): void };
  addListener(
    name: 'onDictationLevel',
    listener: (event: { level: number }) => void,
  ): { remove(): void };
};

const android = Platform.OS === 'android';
const native = android ? requireOptionalNativeModule<DictationModule>('AssistantDictation') : null;
type Status = 'idle' | 'permission' | 'listening' | 'processing';

export function useAssistantDictation(focused: boolean) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string>();
  const [level, setLevel] = useState(0);
  const active = useRef(false);
  const revision = useRef(0);

  const cancel = useCallback(() => {
    revision.current += 1;
    active.current = false;
    setStatus('idle');
    setLevel(0);
    void native?.cancel().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!focused) return;
    const events = native?.addListener('onDictationProcessing', () => {
      if (active.current) setStatus('processing');
    });
    const levels = native?.addListener('onDictationLevel', (event) => {
      if (active.current && Number.isFinite(event.level)) setLevel(event.level);
    });
    const appState = AppState.addEventListener('change', (next) => {
      if (next !== 'active') cancel();
    });
    return () => {
      events?.remove();
      levels?.remove();
      appState.remove();
      cancel();
    };
  }, [cancel, focused]);

  async function start(onText: (value: string) => void) {
    if (active.current || !focused) return;
    setError(undefined);
    setLevel(0);
    if (!native) {
      setError('Bản Android này chưa hỗ trợ nhập giọng nói. Bạn có thể nhập tay.');
      return;
    }
    active.current = true;
    const request = ++revision.current;
    setStatus('permission');
    try {
      const permission = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      );
      if (request !== revision.current) return;
      if (permission !== PermissionsAndroid.RESULTS.GRANTED) {
        setError('Bạn chưa cấp quyền mic. Bạn có thể nhập tay hoặc mở quyền trong Cài đặt.');
        return;
      }
      setStatus('listening');
      const result = await native.start();
      if (request !== revision.current) return;
      if (result.status === 'OK' && result.text?.trim()) onText(result.text.trim());
      else if (result.status === 'NO_MATCH') setError('Mình chưa nghe rõ. Bạn thử nói lại nhé.');
      else if (result.status === 'UNSUPPORTED_LANGUAGE')
        setError('Thiết bị chưa hỗ trợ nhận dạng tiếng Việt.');
      else if (result.status !== 'CANCELLED')
        setError('Chưa chuyển được giọng nói thành chữ. Bạn có thể thử lại hoặc nhập tay.');
    } catch {
      if (request === revision.current)
        setError('Không dùng được mic lúc này. Bạn có thể nhập tay.');
    } finally {
      if (request === revision.current) {
        active.current = false;
        setStatus('idle');
      }
    }
  }

  function stop() {
    if (status !== 'listening') return;
    setStatus('processing');
    void native?.stop().catch(() => cancel());
  }

  return { showMic: android, status, error, level, start, stop, cancel };
}
