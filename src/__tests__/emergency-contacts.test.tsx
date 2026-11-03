import React from 'react';
import { Alert } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import EmergencyContactsScreen from '../../app/emergency-contacts';
import {
  emergencyContactSchema,
  isDuplicatePhone,
} from '@/lib/validation/emergency-contact.schema';
import { useEmergencyContactsStore } from '@/stores/use-emergency-contacts-store';

const mockBack = jest.fn();
let mockParams: { required?: string } = {};
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockBack }),
  useLocalSearchParams: () => mockParams,
}));

const contact = { id: '1', name: 'An', phone: '0912345678', relationship: 'Bố' };
const fillAndSave = async (phone: string) => {
  await fireEvent.press(screen.getByLabelText('Thêm liên hệ'));
  await fireEvent.changeText(screen.getByLabelText('Họ tên'), 'Bình');
  await fireEvent.changeText(screen.getByLabelText('Số điện thoại'), phone);
  await fireEvent.changeText(screen.getByLabelText('Mối quan hệ'), 'Bạn');
  await fireEvent.press(screen.getByLabelText('Lưu liên hệ'));
};

beforeEach(() => {
  jest.clearAllMocks();
  mockParams = {};
  useEmergencyContactsStore.setState({ contacts: [contact] });
});

describe('emergency contact validation', () => {
  it('accepts Vietnamese mobiles and rejects anything else', async () => {
    const parse = (phone: string) =>
      emergencyContactSchema.safeParse({ name: 'A', relationship: 'B', phone }).success;
    expect(parse('0912345678')).toBe(true);
    expect(parse('+84912345678')).toBe(true);
    expect(parse('0212345678')).toBe(false);
    expect(parse('091234')).toBe(false);
  });
  it('treats +84 and 0 as the same number, except for the contact being edited', async () => {
    expect(isDuplicatePhone([contact], '+84912345678')).toBe(true);
    expect(isDuplicatePhone([contact], '+84912345678', '1')).toBe(false);
  });
});

describe('EmergencyContactsScreen', () => {
  it('keeps the entered data and adds nothing when the phone is invalid', async () => {
    await render(<EmergencyContactsScreen />);
    await fillAndSave('123');
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByLabelText('Họ tên').props.value).toBe('Bình');
    expect(useEmergencyContactsStore.getState().contacts).toHaveLength(1);
  });
  it('returns to the blocked flow after the first contact only', async () => {
    mockParams = { required: '1' };
    useEmergencyContactsStore.setState({ contacts: [] });
    const { unmount } = await render(<EmergencyContactsScreen />);
    await fillAndSave('0987654321');
    await waitFor(() => expect(mockBack).toHaveBeenCalledTimes(1));
    await unmount();
    mockBack.mockClear();
    await render(<EmergencyContactsScreen />);
    await fillAndSave('0987654322');
    expect(useEmergencyContactsStore.getState().contacts).toHaveLength(2);
    expect(mockBack).not.toHaveBeenCalled();
  });
  it('warns about the consequence before removing the last contact', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await render(<EmergencyContactsScreen />);
    await fireEvent.press(screen.getByLabelText('Xoá liên hệ An'));
    expect(alert.mock.calls[0][1]).toContain('không thể đăng hoặc đặt chuyến');
    expect(useEmergencyContactsStore.getState().contacts).toHaveLength(1);
    await act(async () => alert.mock.calls[0][2]?.[1].onPress?.());
    expect(useEmergencyContactsStore.getState().contacts).toHaveLength(0);
  });
});
