import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import SignInScreen from '@app/(auth)/sign-in';

const mockReplace = jest.fn();
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, push: mockPush }),
}));

const mockSignInCreate = jest.fn();
const mockSetActive = jest.fn();
jest.mock('@clerk/clerk-expo', () => ({
  useSignIn: () => ({
    signIn: { create: mockSignInCreate, status: null },
    setActive: mockSetActive,
    isLoaded: true,
  }),
}));

jest.mock('@/hooks/use-google-oauth', () => ({
  useGoogleOAuth: () => ({ signInWithGoogle: jest.fn() }),
}));

jest.mock('@/hooks/use-warm-up-browser', () => ({
  useWarmUpBrowser: () => {},
}));

describe('SignInScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows a validation error and does not call Clerk when fields are empty', async () => {
    await render(<SignInScreen />);

    await fireEvent.press(screen.getByText('Đăng nhập'));

    await waitFor(() => {
      expect(screen.getByText('Vui lòng nhập email hoặc số điện thoại.')).toBeTruthy();
    });
    expect(mockSignInCreate).not.toHaveBeenCalled();
  });

  it('accepts a short password on sign-in (must not enforce the sign-up length rule)', async () => {
    mockSignInCreate.mockResolvedValue({ status: 'complete', createdSessionId: 'sess_123' });

    await render(<SignInScreen />);

    await fireEvent.changeText(
      screen.getByPlaceholderText('routeshare@gmail.com'),
      'user@example.com',
    );
    await fireEvent.changeText(screen.getByPlaceholderText('Nhập mật khẩu'), 'short');
    await fireEvent.press(screen.getByText('Đăng nhập'));

    await waitFor(() => {
      expect(mockSignInCreate).toHaveBeenCalledWith({
        identifier: 'user@example.com',
        password: 'short',
      });
    });
    await waitFor(() => {
      expect(mockSetActive).toHaveBeenCalledWith({ session: 'sess_123' });
      expect(mockReplace).toHaveBeenCalledWith('/(tabs)');
    });
  });

  it('shows a translated error message when Clerk rejects the credentials', async () => {
    mockSignInCreate.mockRejectedValue({
      errors: [{ code: 'form_password_incorrect' }],
    });

    await render(<SignInScreen />);

    await fireEvent.changeText(
      screen.getByPlaceholderText('routeshare@gmail.com'),
      'user@example.com',
    );
    await fireEvent.changeText(screen.getByPlaceholderText('Nhập mật khẩu'), 'wrongpassword');
    await fireEvent.press(screen.getByText('Đăng nhập'));

    await waitFor(() => {
      expect(
        screen.getAllByText('Mật khẩu không chính xác. Vui lòng kiểm tra lại.').length,
      ).toBeGreaterThanOrEqual(1);
    });
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
