import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { useAuth } from '@/context/auth.context';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ||
  '9029839848-5cnriouff5iosc0ek0p5i5169e0m091g.apps.googleusercontent.com';

const GOOGLE_ANDROID_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

export function useGoogleOAuth() {
  const router = useRouter();
  const { loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: GOOGLE_WEB_CLIENT_ID,
    webClientId: GOOGLE_WEB_CLIENT_ID,
    androidClientId: GOOGLE_ANDROID_CLIENT_ID,
    iosClientId: GOOGLE_IOS_CLIENT_ID,
  });

  useEffect(() => {
    if (!response) return;

    if (response.type === 'success') {
      const idToken = response.params?.id_token;
      if (!idToken) {
        setErrorMessage('Không nhận được mã xác thực id_token từ Google.');
        return;
      }

      setLoading(true);
      loginWithGoogle(idToken)
        .then(() => {
          router.replace('/(tabs)');
        })
        .catch((err: any) => {
          console.error('Google Sign In Error:', err);
          const msg =
            err.graphQLErrors?.[0]?.message ||
            err.message ||
            'Đăng nhập Google thất bại. Vui lòng thử lại.';
          setErrorMessage(msg);
        })
        .finally(() => {
          setLoading(false);
        });
    } else if (response.type === 'error') {
      console.error('Google Auth Session Error:', response.error);
      setErrorMessage(
        response.error?.message ||
          'Lỗi xác thực với Google. Vui lòng kiểm tra lại cấu hình tài khoản Google.',
      );
    }
  }, [response, loginWithGoogle, router]);

  const signInWithGoogle = async (): Promise<{ ok: boolean; errorMessage?: string }> => {
    setErrorMessage(null);
    if (!request) {
      return { ok: false, errorMessage: 'Đang tải cấu hình Google... Vui lòng thử lại sau giây lát.' };
    }

    try {
      setLoading(true);
      const res = await promptAsync();
      if (res.type === 'cancel' || res.type === 'dismiss') {
        setLoading(false);
        return { ok: false };
      }
      return { ok: true };
    } catch (err: any) {
      setLoading(false);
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
