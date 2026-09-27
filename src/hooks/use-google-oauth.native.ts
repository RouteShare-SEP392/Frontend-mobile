import { useEffect, useState, useMemo } from 'react';
import * as Google from 'expo-auth-session/providers/google';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { makeRedirectUri } from 'expo-auth-session';
import { useAuth } from '@/context/auth.context';

const GOOGLE_WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ||
  '9029839848-5cnriouff5iosc0ek0p5i5169e0m091g.apps.googleusercontent.com';

const GOOGLE_ANDROID_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

// Cấu hình redirectUri: Trong Expo Go ưu tiên proxy HTTPS auth.expo.io, trên standalone dùng scheme native
const GOOGLE_REDIRECT_URI =
  process.env.EXPO_PUBLIC_GOOGLE_REDIRECT_URI ||
  (isExpoGo
    ? 'https://auth.expo.io/@anonymous/routeshare-mobile'
    : makeRedirectUri({
        scheme: 'routeshare',
        native: 'com.routeshare.app:/oauthredirect',
        ...({ useProxy: true } as any),
      }));

export function useGoogleOAuth() {
  const { loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const googleAuthConfig = useMemo(
    () => ({
      clientId: GOOGLE_WEB_CLIENT_ID,
      webClientId: GOOGLE_WEB_CLIENT_ID,
      androidClientId: GOOGLE_ANDROID_CLIENT_ID,
      iosClientId: GOOGLE_IOS_CLIENT_ID,
      redirectUri: GOOGLE_REDIRECT_URI,
    }),
    [],
  );

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest(googleAuthConfig, {
    scheme: 'routeshare',
    native: 'com.routeshare.app:/oauthredirect',
    ...({ useProxy: true } as any),
  });

  useEffect(() => {
    if (request?.redirectUri && __DEV__) {
      console.log(
        '📍 [Google OAuth] Authorized Redirect URI cần có trên Google Cloud Console:',
        request.redirectUri,
      );
    }
  }, [request?.redirectUri]);

  useEffect(() => {
    if (!response) return;

    const handleResponse = async () => {
      if (response.type === 'success') {
        const idToken = response.params?.id_token;
        if (!idToken) {
          setErrorMessage('Không nhận được mã xác thực id_token từ Google.');
          return;
        }

        setLoading(true);
        try {
          // NavigationGuard (app/_layout.tsx) redirects to /(tabs) reactively
          // once isAuthenticated flips true — an explicit replace() here would
          // race it and can corrupt the navigator state.
          await loginWithGoogle(idToken);
        } catch (err: any) {
          console.error('Google Sign In Error:', err);
          const msg =
            err.graphQLErrors?.[0]?.message ||
            err.message ||
            'Đăng nhập Google thất bại. Vui lòng thử lại.';
          setErrorMessage(msg);
        } finally {
          setLoading(false);
        }
        return;
      }

      if (response.type === 'error') {
        console.error('Google Auth Session Error:', response.error);
        const isStateMismatch =
          response.error?.message?.includes('Cross-Site') ||
          response.error?.message?.includes('state');

        if (isStateMismatch) {
          setErrorMessage(
            `Phiên đăng nhập Google bị lệch (State mismatch). Hãy kiểm tra URI chuyển hướng: ${request?.redirectUri || 'Chưa xác định'}`,
          );
        } else {
          setErrorMessage(
            response.error?.message ||
              'Lỗi xác thực với Google. Vui lòng kiểm tra lại cấu hình tài khoản Google.',
          );
        }
      }
    };

    void handleResponse();
  }, [response, loginWithGoogle, request?.redirectUri]);

  const signInWithGoogle = async (): Promise<{ ok: boolean; errorMessage?: string }> => {
    setErrorMessage(null);
    if (!request) {
      return {
        ok: false,
        errorMessage: 'Đang tải cấu hình Google... Vui lòng thử lại sau giây lát.',
      };
    }

    try {
      const res = await promptAsync({
        ...({ useProxy: true } as any),
      });
      if (res.type === 'cancel' || res.type === 'dismiss') {
        return { ok: false };
      }
      return { ok: true };
    } catch (err: any) {
      console.error('Google Prompt Error:', err);
      return { ok: false, errorMessage: err.message || 'Lỗi mở cửa sổ đăng nhập Google.' };
    }
  };

  return {
    signInWithGoogle,
    loading,
    errorMessage,
  };
}
