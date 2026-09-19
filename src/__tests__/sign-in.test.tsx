import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import SignInScreen from '@app/(auth)/sign-in';

const mockReplace = jest.fn();
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, push: mockPush }),
}));

const mockSignIn = jest.fn();
jest.mock('@/context/auth.context', () => ({
  useAuth: () => ({
    signIn: mockSignIn,
    loginWithGoogle: jest.fn(),
    completeGoogleOnboarding: jest.fn(),
    isLoading: false,
    isAuthenticated: false,
  }),
}));

jest.mock('@apollo/client', () => ({
  gql: (literals: any) => literals[0],
}));

jest.mock('@apollo/client/react', () => ({
  useMutation: () => [jest.fn()],
  useLazyQuery: () => [jest.fn(), { loading: false, data: null }],
  useQuery: () => ({ loading: false, data: null }),
}));

jest.mock('@/hooks/use-google-oauth', () => ({
  useGoogleOAuth: () => ({
    signInWithGoogle: jest.fn(),
    loading: false,
  }),
}));

jest.mock('@/hooks/use-warm-up-browser', () => ({
  useWarmUpBrowser: () => {},
}));

describe('SignInScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows a validation error and does not call signIn when fields are empty', async () => {
    await render(<SignInScreen />);

    await fireEvent.press(screen.getByText('Đăng nhập'));

    await waitFor(() => {
      expect(screen.getByText('Vui lòng nhập email hoặc số điện thoại.')).toBeTruthy();
    });

    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it('navigates to forgot-password screen when link is pressed', async () => {
    await render(<SignInScreen />);

    await fireEvent.press(screen.getByText('Quên mật khẩu?'));

    expect(mockPush).toHaveBeenCalledWith('/(auth)/forgot-password');
  });

  it('navigates to sign-up screen when link is pressed', async () => {
    await render(<SignInScreen />);

    await fireEvent.press(screen.getByText('Đăng ký ngay'));

    expect(mockPush).toHaveBeenCalledWith('/(auth)/sign-up');
  });
});
