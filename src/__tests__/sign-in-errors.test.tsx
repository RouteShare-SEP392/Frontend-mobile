import { act, renderHook } from '@testing-library/react-native';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { useSignIn } from '@/hooks/use-sign-in';

const mockSignIn = jest.fn();
jest.mock('@/context/auth.context', () => ({ useAuth: () => ({ signIn: mockSignIn }) }));
jest.mock('@/hooks/use-google-oauth', () => ({ useGoogleOAuth: () => ({ loading: false }) }));

describe('sign-in failure feedback', () => {
  afterEach(() => jest.restoreAllMocks());

  it('shows wrong credentials on the form without logging the handled rejection again', async () => {
    const message = 'Email/Số điện thoại hoặc mật khẩu không chính xác.';
    mockSignIn.mockRejectedValueOnce(
      new CombinedGraphQLErrors({
        errors: [{ message, path: ['signIn'], extensions: { code: 'BAD_REQUEST' } }],
      }),
    );
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { result } = await renderHook(() => useSignIn());
    await act(async () => {
      result.current.control._formValues.identifier = 'passenger@example.com';
      result.current.control._formValues.password = 'wrong-password';
    });
    await act(async () => {
      await result.current.onSignInPress();
    });
    expect(result.current.errorMessage).toBe(message);
    expect(log).not.toHaveBeenCalled();
  });

  it('masks raw network failure details with Vietnamese feedback', async () => {
    mockSignIn.mockRejectedValueOnce(new Error('fetch failed: private upstream details'));
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const { result } = await renderHook(() => useSignIn());
    await act(async () => {
      result.current.control._formValues.identifier = 'passenger@example.com';
      result.current.control._formValues.password = 'wrong-password';
    });
    await act(async () => {
      await result.current.onSignInPress();
    });
    expect(result.current.errorMessage).toBe('Không kết nối được máy chủ. Vui lòng thử lại.');
  });
});
