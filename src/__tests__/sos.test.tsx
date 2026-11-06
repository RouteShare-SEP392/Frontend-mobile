import React from 'react';
import { Linking } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SosButton } from '@/components/sos/sos-button';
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
    expect(screen.queryByText('Hỗ trợ khẩn cấp')).toBeNull();
  });
  it('opens emergency assistance without fake delivery or recording claims', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await render(<SosButton />);
    await fireEvent(button(), 'pressIn');
    await act(async () => jest.advanceTimersByTime(3000));
    expect(screen.getByText('Hỗ trợ khẩn cấp')).toBeTruthy();
    expect(screen.getByText(/chưa hỗ trợ gửi SMS/)).toBeTruthy();
    expect(screen.queryByText(/Đã gửi SMS|Đang ghi âm/)).toBeNull();
    await fireEvent.press(screen.getByLabelText('Gọi 113'));
    expect(open).toHaveBeenCalledWith('tel:113');
    open.mockRestore();
  });
});
