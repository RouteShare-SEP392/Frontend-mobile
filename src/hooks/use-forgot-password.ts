import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useSignIn as useClerkSignIn } from '@clerk/clerk-expo';
import { useMutation } from '@apollo/client/react';
import { SYNC_CURRENT_USER } from '@/graphql/mutations/auth.mutations';
import { translateClerkError } from '@/lib/clerk-error-translator';
import { useGoogleOAuth } from '@/hooks/use-google-oauth';

/**
 * Owns the 3-step reset-password flow (request OTP -> verify OTP -> set new
 * password), plus the Google-account fallback, for `app/(auth)/forgot-password.tsx`.
 */
export function useForgotPassword() {
  const router = useRouter();
  const { signIn, setActive, isLoaded } = useClerkSignIn();
  const { signInWithGoogle } = useGoogleOAuth();
  const [syncCurrentUser] = useMutation<any>(SYNC_CURRENT_USER);

  // 3-Step Flow: 1 = Email, 2 = Verify OTP, 3 = New Password
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isGoogleAccount, setIsGoogleAccount] = useState(false);

  // Step 1: Request Password Reset OTP
  const onRequestReset = useCallback(async () => {
    if (!isLoaded || !signIn) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage('Vui lòng nhập địa chỉ email của bạn.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsGoogleAccount(false);

    try {
      await signIn.create({
        strategy: 'reset_password_email_code',
        identifier: trimmedEmail,
      });
      setSuccessMessage(`Mã xác thực đã được gửi tới ${trimmedEmail}.`);
      setStep(2);
    } catch (err: any) {
      console.error('Password reset request error:', err);
      const firstError = err?.errors?.[0];
      const errCode = firstError?.code || '';
      const rawMsg = (firstError?.longMessage || firstError?.message || '').toLowerCase();

      // Detect if user account is Google OAuth only (no local password)
      if (
        errCode === 'strategy_for_user_invalid' ||
        rawMsg.includes('verification strategy is not valid') ||
        rawMsg.includes('strategy is not valid')
      ) {
        setIsGoogleAccount(true);
        setErrorMessage(
          'Email này được đăng ký trực tiếp bằng tài khoản Google. Bạn có thể bấm nút "Tiếp tục với Google" bên dưới để đăng nhập ngay mà không cần mật khẩu.'
        );
      } else {
        setErrorMessage(
          translateClerkError(err, 'Không thể gửi mã xác thực. Vui lòng kiểm tra lại địa chỉ email.')
        );
      }
    } finally {
      setLoading(false);
    }
  }, [isLoaded, signIn, email]);

  // Step 2: Verify OTP Code before showing Password input
  const onVerifyOtp = useCallback(async () => {
    if (!isLoaded || !signIn) return;

    const trimmedCode = code.trim();
    if (!trimmedCode) {
      setErrorMessage('Vui lòng nhập mã xác thực OTP.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      // Attempt verification of OTP code
      const result = await signIn.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code: trimmedCode,
      });

      console.log('Clerk OTP attempt result status:', result.status);

      if (
        result.status === 'needs_new_password' ||
        result.status === 'needs_first_factor'
      ) {
        setSuccessMessage('Mã xác thực chính xác! Vui lòng thiết lập mật khẩu mới.');
        setStep(3);
      } else if (result.status === 'complete') {
        // Edge case: In case session already finalized
        await setActive({ session: result.createdSessionId });
        router.replace('/(tabs)');
      } else {
        // Advance to step 3 to input password
        setStep(3);
      }
    } catch (err: any) {
      console.error('OTP verification error:', err);
      const firstError = err?.errors?.[0];
      const errCode = firstError?.code || '';
      const rawMsg = (firstError?.longMessage || firstError?.message || '').toLowerCase();

      // If Clerk says password is required for this attempt, the OTP is good and expects password
      if (
        errCode === 'form_password_missing' ||
        errCode === 'param_missing' ||
        rawMsg.includes('password')
      ) {
        setSuccessMessage('Mã xác thực hợp lệ! Hãy nhập mật khẩu mới.');
        setStep(3);
      } else {
        setErrorMessage(
          translateClerkError(
            err,
            'Mã xác thực không chính xác hoặc đã hết hạn. Vui lòng kiểm tra lại.'
          )
        );
      }
    } finally {
      setLoading(false);
    }
  }, [isLoaded, signIn, code, setActive, router]);

  // Step 3: Set New Password & Sync with PostgreSQL RDS
  const onSetNewPassword = useCallback(async () => {
    if (!isLoaded || !signIn) return;

    if (newPassword.length < 8) {
      setErrorMessage('Mật khẩu mới phải có ít nhất 8 ký tự.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận không khớp với mật khẩu mới.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      let result: any;

      // Method 1: Try resetPassword if available
      if (typeof (signIn as any).resetPassword === 'function') {
        try {
          result = await (signIn as any).resetPassword({
            password: newPassword,
          });
        } catch (e: any) {
          console.warn('resetPassword method failed, trying attemptFirstFactor fallback:', e);
          result = await signIn.attemptFirstFactor({
            strategy: 'reset_password_email_code',
            code: code.trim(),
            password: newPassword,
          });
        }
      } else {
        result = await signIn.attemptFirstFactor({
          strategy: 'reset_password_email_code',
          code: code.trim(),
          password: newPassword,
        });
      }

      if (result.status === 'complete') {
        const sessionId = result.createdSessionId;
        await setActive({ session: sessionId });

        // Zero-Trust: Hash and synchronize new password to PostgreSQL RDS
        try {
          const sessionToken =
            (await (signIn as any).createdSession?.getToken()) || null;
          console.log('[RouteShare] Syncing updated password to PostgreSQL RDS...');
          await syncCurrentUser({
            variables: {
              token: sessionToken,
              password: newPassword, // Backend will bcrypt hash and save to users.password_hash
            },
          });
          console.log('[RouteShare] Successfully persisted password in PostgreSQL RDS!');
        } catch (syncErr: any) {
          console.warn('[RouteShare Sync Warning]: Could not persist password to RDS:', syncErr);
        }

        router.replace('/(tabs)');
      } else {
        setErrorMessage('Đặt lại mật khẩu chưa hoàn tất. Vui lòng thử lại.');
      }
    } catch (err: any) {
      console.error('Password reset submit error:', err);
      setErrorMessage(
        translateClerkError(err, 'Đặt lại mật khẩu thất bại. Vui lòng thử lại.')
      );
    } finally {
      setLoading(false);
    }
  }, [isLoaded, signIn, code, newPassword, confirmPassword, setActive, syncCurrentUser, router]);

  // 1-Tap Google Sign-in fallback for Google OAuth accounts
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
    step,
    setStep,
    email,
    setEmail,
    code,
    setCode,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    loading,
    errorMessage,
    setErrorMessage,
    successMessage,
    setSuccessMessage,
    isGoogleAccount,
    onRequestReset,
    onVerifyOtp,
    onSetNewPassword,
    onGoogleSignInPress,
  };
}
