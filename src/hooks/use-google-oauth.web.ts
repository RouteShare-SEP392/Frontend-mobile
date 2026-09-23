import { useState } from 'react';

/** Web: Google OAuth needs secure context — use email/password or Expo Go on mobile */
export function useGoogleOAuth() {
  const [loading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const signInWithGoogle = async (): Promise<{ ok: boolean; errorMessage?: string }> => {
    const msg =
      typeof window !== 'undefined' && !window.isSecureContext
        ? 'Google OAuth không chạy trên http://IP-LAN. Mở http://localhost:8081 hoặc dùng Expo Go trên điện thoại.'
        : 'Đăng nhập Google trên web: dùng email/mật khẩu, hoặc Expo Go trên điện thoại.';
    setErrorMessage(msg);
    return { ok: false, errorMessage: msg };
  };

  return {
    signInWithGoogle,
    loading,
    errorMessage,
  };
}
