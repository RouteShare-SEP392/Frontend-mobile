import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useOAuth } from '@clerk/clerk-expo';

type GoogleOAuthResult = { ok: true } | { ok: false; errorMessage?: string };

/**
 * Shared Google OAuth flow used by both sign-in and forgot-password (Google-only
 * account fallback), so the session-extraction logic only lives in one place.
 */
export function useGoogleOAuth() {
  const router = useRouter();
  const { startOAuthFlow } = useOAuth({ strategy: 'oauth_google' });

  const signInWithGoogle = useCallback(async (): Promise<GoogleOAuthResult> => {
    const result = await startOAuthFlow();

    // Silent no-op if user simply dismissed or closed the browser popup
    if (
      result?.authSessionResult?.type === 'cancel' ||
      result?.authSessionResult?.type === 'dismiss'
    ) {
      return { ok: false };
    }

    const activeSessionId =
      result?.createdSessionId ||
      result?.signIn?.createdSessionId ||
      result?.signUp?.createdSessionId;

    if (activeSessionId && result?.setActive) {
      await result.setActive({ session: activeSessionId });
      router.replace('/(tabs)');
      return { ok: true };
    }

    return {
      ok: false,
      errorMessage: 'Đăng nhập bằng Google không thành công. Vui lòng thử lại.',
    };
  }, [startOAuthFlow, router]);

  return { signInWithGoogle };
}
