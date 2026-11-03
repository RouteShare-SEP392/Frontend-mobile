import React from 'react';
import { Linking } from 'react-native';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import { SosButton } from '@/components/sos/sos-button';
import { useSosAlert } from '@/hooks/use-sos-alert';
import { useEmergencyContactsStore } from '@/stores/use-emergency-contacts-store';

beforeEach(() => {
  jest.useFakeTimers();
  useEmergencyContactsStore.getState().resetContacts();
});
afterEach(() => jest.useRealTimers());

const button = () => screen.getByLabelText('SOS');

describe('SosButton', () => {
  it('sends nothing when released before 3 seconds', async () => {
    await render(<SosButton />);
    await fireEvent(button(), 'pressIn');
    await act(async () => jest.advanceTimersByTime(2900));
    await fireEvent(button(), 'pressOut');
    await act(async () => jest.advanceTimersByTime(1000));
    expect(screen.queryByText('SOS đã được kích hoạt')).toBeNull();
  });
  it('triggers after 3 seconds, says it is simulated and offers a real 113 call', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await render(<SosButton />);
    await fireEvent(button(), 'pressIn');
    await act(async () => jest.advanceTimersByTime(3000));
    expect(screen.getByText('SOS đã được kích hoạt')).toBeTruthy();
    expect(screen.getByText(/Bản mô phỏng/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Gọi 113'));
    expect(open).toHaveBeenCalledWith('tel:113');
    open.mockRestore();
  });
});

describe('useSosAlert', () => {
  it('stays idle until triggered', async () => {
    const send = jest.fn(async () => {});
    await renderHook(() => useSosAlert(false, 1, send));
    expect(send).not.toHaveBeenCalled();
  });
  it('retries automatically, reports failure, and can be retried by the user', async () => {
    const send = jest.fn<Promise<void>, []>().mockRejectedValue(new Error('down'));
    const { result } = await renderHook(() => useSosAlert(true, 1, send));
    await act(async () => {});
    expect(send).toHaveBeenCalledTimes(3);
    expect(result.current.status).toBe('failed');
    send.mockResolvedValue(undefined);
    await act(async () => result.current.retry());
    expect(result.current.status).toBe('sent');
  });
  it('reports no contacts without trying to send', async () => {
    const send = jest.fn(async () => {});
    const { result } = await renderHook(() => useSosAlert(true, 0, send));
    await act(async () => {});
    expect(send).not.toHaveBeenCalled();
    expect(result.current.status).toBe('no-contacts');
  });
  it('counts the 30-second recording down to zero and stops', async () => {
    const { result } = await renderHook(() => useSosAlert(true, 0, jest.fn()));
    await act(async () => jest.advanceTimersByTime(29000));
    expect(result.current.secondsLeft).toBe(1);
    await act(async () => jest.advanceTimersByTime(5000));
    expect(result.current.secondsLeft).toBe(0);
  });
});
