import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useSignIn as useClerkSignIn } from '@clerk/clerk-expo';
import { useMutation } from '@apollo/client/react';
import { SYNC_CURRENT_USER } from '@/graphql/mutations/auth.mutations';
import { translateClerkError } from '@/lib/clerk-error-translator';
import { useGoogleOAuth } from '@/hooks/use-google-oauth';
import {
  forgotPasswordEmailSchema,
  forgotPasswordOtpSchema,
  forgotPasswordNewPasswordSchema,
  type ForgotPasswordEmailFormValues,
  type ForgotPasswordOtpFormValues,
  type ForgotPasswordNewPasswordFormValues,
} from '@/lib/validation/auth.schemas';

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
  // Kept outside the form so step 2/3 can still read/display it (e.g. resend OTP, header text).
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [submittedCode, setSubmittedCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isGoogleAccount, setIsGoogleAccount] = useState(false);

  const emailForm = useForm<ForgotPasswordEmailFormValues>({
    resolver: zodResolver(forgotPasswordEmailSchema),
    defaultValues: { email: '' },
  });

  const otpForm = useForm<ForgotPasswordOtpFormValues>({
    resolver: zodResolver(forgotPasswordOtpSchema),
    defaultValues: { code: '' },
  });

  const newPasswordForm = useForm<ForgotPasswordNewPasswordFormValues>({
    resolver: zodResolver(forgotPasswordNewPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  // Step 1: Request Password Reset OTP
  const onRequestReset = emailForm.handleSubmit(async ({ email }) => {
    if (!isLoaded || !signIn) return;

    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsGoogleAccount(false);

    try {
      await signIn.create({
        strategy: 'reset_password_email_code',
        identifier: email,
      });
      setSubmittedEmail(email);
      setSuccessMessage(`Mã xác thực đã được gửi tới ${email}.`);
      setStep(2);
    } catch (err: any) {
      console.warn('[RouteShare Auth]: Password reset request handled:', err?.message || err);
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
          'Email này được đăng ký trực tiếp bằng tài khoản Google. Bạn có thể bấm nút "Tiếp tục với Google" bên dưới để đăng nhập ngay mà không cần mật khẩu.',
        );
      } else {
        setErrorMessage(
          translateClerkError(
            err,
            'Không thể gửi mã xác thực. Vui lòng kiểm tra lại địa chỉ email.',
          ),
        );
      }
    } finally {
      setLoading(false);
    }
  });

  // Step 2: Verify OTP Code before showing Password input
  const onVerifyOtp = otpForm.handleSubmit(async ({ code }) => {
    if (!isLoaded || !signIn) return;

    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      // Attempt verification of OTP code
      const result = await signIn.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code,
      });

      console.log('Clerk OTP attempt result status:', result.status);

      if (result.status === 'needs_new_password' || result.status === 'needs_first_factor') {
        setSubmittedCode(code);
        setSuccessMessage('Mã xác thực chính xác! Vui lòng thiết lập mật khẩu mới.');
        setStep(3);
      } else if (result.status === 'complete') {
        // Edge case: In case session already finalized
        await setActive({ session: result.createdSessionId });
        router.replace('/(tabs)');
      } else {
        // Advance to step 3 to input password
        setSubmittedCode(code);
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
        setSubmittedCode(code);
        setSuccessMessage('Mã xác thực hợp lệ! Hãy nhập mật khẩu mới.');
        setStep(3);
      } else {
        setErrorMessage(
          translateClerkError(
            err,
            'Mã xác thực không chính xác hoặc đã hết hạn. Vui lòng kiểm tra lại.',
          ),
        );
      }
    } finally {
      setLoading(false);
    }
  });

  // Step 3: Set New Password & Sync with PostgreSQL RDS
  const onSetNewPassword = newPasswordForm.handleSubmit(async ({ newPassword }) => {
    if (!isLoaded || !signIn) return;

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
            code: submittedCode,
            password: newPassword,
          });
        }
      } else {
        result = await signIn.attemptFirstFactor({
          strategy: 'reset_password_email_code',
          code: submittedCode,
          password: newPassword,
        });
      }

      if (result.status === 'complete') {
        const sessionId = result.createdSessionId;
        await setActive({ session: sessionId });

        // Zero-Trust: Hash and synchronize new password to PostgreSQL RDS
        try {
          const sessionToken = (await (signIn as any).createdSession?.getToken()) || null;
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
      setErrorMessage(translateClerkError(err, 'Đặt lại mật khẩu thất bại. Vui lòng thử lại.'));
    } finally {
      setLoading(false);
    }
  });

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
        translateClerkError(err, 'Đăng nhập bằng Google thất bại. Vui lòng thử lại.'),
      );
    } finally {
      setLoading(false);
    }
  }, [signInWithGoogle]);

  return {
    step,
    setStep,
    emailControl: emailForm.control,
    emailErrors: emailForm.formState.errors,
    submittedEmail,
    otpControl: otpForm.control,
    otpErrors: otpForm.formState.errors,
    onResendOtp: onRequestReset,
    newPasswordControl: newPasswordForm.control,
    newPasswordErrors: newPasswordForm.formState.errors,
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
