import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import SignInScreen from '@app/(auth)/sign-in';

const mockReplace = jest.fn();
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, push: mockPush }),
}));

jest.mock('react-hook-form', () => {
  const actual = jest.requireActual('react-hook-form');
  return {
    ...actual,
    Controller: ({ render: renderField }: any) =>
      renderField({ field: { value: '', onChange: jest.fn() } }),
  };
});

const mockOnSignInPress = jest.fn();
const mockHandleGoogleSignIn = jest.fn();
let mockFormErrors: Record<string, any> = {};

jest.mock('@/hooks/use-sign-in', () => ({
  useSignIn: () => ({
    control: {},
    formErrors: mockFormErrors,
    loading: false,
    errorMessage: null,
    setErrorMessage: jest.fn(),
    onSignInPress: mockOnSignInPress,
    handleGoogleSignIn: mockHandleGoogleSignIn,
  }),
}));

jest.mock('@/hooks/use-warm-up-browser', () => ({
  useWarmUpBrowser: () => {},
}));

describe('SignInScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFormErrors = {};
  });

  it('renders screen and calls onSignInPress when Đăng nhập button is clicked', async () => {
    const screen = await render(<SignInScreen />);

    fireEvent.press(screen.getByText('Đăng nhập'));

    expect(mockOnSignInPress).toHaveBeenCalled();
  });

  it('displays validation error message when present in formErrors', async () => {
    mockFormErrors = {
      identifier: { message: 'Vui lòng nhập email hoặc số điện thoại.' },
    };

    const screen = await render(<SignInScreen />);

    expect(screen.getByText('Vui lòng nhập email hoặc số điện thoại.')).toBeTruthy();
  });

  it('navigates to forgot-password screen when link is pressed', async () => {
    const screen = await render(<SignInScreen />);

    fireEvent.press(screen.getByText('Quên mật khẩu?'));

    expect(mockPush).toHaveBeenCalledWith('/(auth)/forgot-password');
  });

  it('navigates to sign-up screen when link is pressed', async () => {
    const screen = await render(<SignInScreen />);

    fireEvent.press(screen.getByText('Đăng ký ngay'));

    expect(mockPush).toHaveBeenCalledWith('/(auth)/sign-up');
  });
});
