import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useSignIn as useClerkSignIn } from '@clerk/clerk-expo';
import { translateClerkError } from '@/lib/clerk-error-translator';
import { useGoogleOAuth } from '@/hooks/use-google-oauth';

/**
 * Owns all sign-in business logic (email/password, 2FA, Google OAuth) so the
 * `app/(auth)/sign-in.tsx` route only has to render UI from this hook's state.
 */
export function useSignIn() {
  const router = useRouter();
  const { signIn, setActive, isLoaded } = useClerkSignIn();
  const { signInWithGoogle } = useGoogleOAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [pending2FA, setPending2FA] = useState(false);
  const [secondFactorCode, setSecondFactorCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const onSignInPress = useCallback(async () => {
    if (!isLoaded || !signIn) return;

    if (password.length < 8) {
      setErrorMessage('Mật khẩu phải có ít nhất 8 ký tự.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const result = await signIn.create({
        identifier: identifier.trim(),
        password,
      });

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        router.replace('/(tabs)');
      } else if (result.status === 'needs_second_factor') {
        setPending2FA(true);
        const emailFactor = (result as any).supportedSecondFactors?.find(
          (f: any) => f.strategy === 'email_code'
        );
        if (emailFactor) {
          await signIn.prepareSecondFactor({ strategy: 'email_code' });
        }
      } else if (result.status === 'needs_first_factor') {
        const emailFactor = (result as any).supportedFirstFactors?.find(
          (f: any) => f.strategy === 'email_code'
        );
        if (emailFactor) {
          await signIn.prepareFirstFactor({
            strategy: 'email_code',
            emailAddressId: emailFactor.emailAddressId,
          });
          setPending2FA(true);
        } else {
          setErrorMessage(`Đăng nhập yêu cầu bước bổ sung: ${result.status}`);
        }
      } else {
        setErrorMessage(`Trạng thái đăng nhập: ${result.status}`);
      }
    } catch (err: any) {
      setErrorMessage(
        translateClerkError(err, 'Đăng nhập không thành công. Vui lòng kiểm tra lại thông tin.')
      );
    } finally {
      setLoading(false);
    }
  }, [isLoaded, signIn, identifier, password, setActive, router]);

  const onVerify2FAPress = useCallback(async () => {
    if (!isLoaded || !signIn) return;

    setLoading(true);
    setErrorMessage(null);

    try {
      let completeResult: any;
      if (signIn.status === 'needs_second_factor') {
        completeResult = await signIn.attemptSecondFactor({
          strategy: 'email_code',
          code: secondFactorCode.trim(),
        });
      } else if (signIn.status === 'needs_first_factor') {
        completeResult = await signIn.attemptFirstFactor({
          strategy: 'email_code',
          code: secondFactorCode.trim(),
        });
      }

      if (completeResult?.status === 'complete') {
        await setActive({ session: completeResult.createdSessionId });
        router.replace('/(tabs)');
      } else {
        setErrorMessage('Mã xác thực không hợp lệ hoặc chưa hoàn tất.');
      }
    } catch (err: any) {
      setErrorMessage(
        translateClerkError(err, 'Xác thực mã thất bại. Vui lòng kiểm tra lại.')
      );
    } finally {
      setLoading(false);
    }
  }, [isLoaded, signIn, secondFactorCode, setActive, router]);

  const onGoogleSignInPress = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const result = await signInWithGoogle();
      if (!result.ok && result.errorMessage) {
        setErrorMessage(result.errorMessage);
      }
    } catch (err: any) {
      console.error('Google OAuth error:', err);
      setErrorMessage(
        translateClerkError(err, 'Đăng nhập bằng Google thất bại. Vui lòng thử lại.')
      );
    } finally {
      setLoading(false);
    }
  }, [signInWithGoogle]);

  return {
    identifier,
    setIdentifier,
    password,
    setPassword,
    pending2FA,
    setPending2FA,
    secondFactorCode,
    setSecondFactorCode,
    loading,
    errorMessage,
    setErrorMessage,
    onSignInPress,
    onVerify2FAPress,
    onGoogleSignInPress,
  };
}
