import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useSignIn as useClerkSignIn } from '@clerk/clerk-expo';
import { translateClerkError } from '@/lib/clerk-error-translator';
import { useGoogleOAuth } from '@/hooks/use-google-oauth';
import {
  signInSchema,
  secondFactorSchema,
  type SignInFormValues,
  type SecondFactorFormValues,
} from '@/lib/validation/auth.schemas';

/**
 * Owns all sign-in business logic (email/password, 2FA, Google OAuth) so the
 * `app/(auth)/sign-in.tsx` route only has to render UI from this hook's state.
 */
export function useSignIn() {
  const router = useRouter();
  const { signIn, setActive, isLoaded } = useClerkSignIn();
  const { signInWithGoogle } = useGoogleOAuth();

  const [pending2FA, setPending2FA] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const form = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { identifier: '', password: '' },
  });

  const secondFactorForm = useForm<SecondFactorFormValues>({
    resolver: zodResolver(secondFactorSchema),
    defaultValues: { code: '' },
  });

  const onSignInPress = form.handleSubmit(async ({ identifier, password }) => {
    if (!isLoaded || !signIn) return;

    setLoading(true);
    setErrorMessage(null);

    try {
      const result = await signIn.create({ identifier, password });

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        router.replace('/(tabs)');
      } else if (result.status === 'needs_second_factor') {
        setPending2FA(true);
        const emailFactor = (result as any).supportedSecondFactors?.find(
          (f: any) => f.strategy === 'email_code',
        );
        if (emailFactor) {
          await signIn.prepareSecondFactor({ strategy: 'email_code' });
        }
      } else if (result.status === 'needs_first_factor') {
        const emailFactor = (result as any).supportedFirstFactors?.find(
          (f: any) => f.strategy === 'email_code',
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
      const translated = translateClerkError(
        err,
        'Đăng nhập không thành công. Vui lòng kiểm tra lại thông tin.',
      );
      setErrorMessage(translated);

      const firstError = err?.errors?.[0];
      const code = (firstError?.code || '').toLowerCase();
      const paramName = (firstError?.meta?.paramName || firstError?.paramName || '').toLowerCase();

      if (code === 'form_password_incorrect' || paramName === 'password') {
        form.setError('password', { type: 'manual', message: translated });
      } else if (code === 'form_identifier_not_found' || paramName === 'identifier') {
        form.setError('identifier', { type: 'manual', message: translated });
      }
    } finally {
      setLoading(false);
    }
  });

  const onVerify2FAPress = secondFactorForm.handleSubmit(async ({ code }) => {
    if (!isLoaded || !signIn) return;

    setLoading(true);
    setErrorMessage(null);

    try {
      let completeResult: any;
      if (signIn.status === 'needs_second_factor') {
        completeResult = await signIn.attemptSecondFactor({
          strategy: 'email_code',
          code,
        });
      } else if (signIn.status === 'needs_first_factor') {
        completeResult = await signIn.attemptFirstFactor({
          strategy: 'email_code',
          code,
        });
      }

      if (completeResult?.status === 'complete') {
        await setActive({ session: completeResult.createdSessionId });
        router.replace('/(tabs)');
      } else {
        setErrorMessage('Mã xác thực không hợp lệ hoặc chưa hoàn tất.');
      }
    } catch (err: any) {
      setErrorMessage(translateClerkError(err, 'Xác thực mã thất bại. Vui lòng kiểm tra lại.'));
    } finally {
      setLoading(false);
    }
  });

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
    control: form.control,
    formErrors: form.formState.errors,
    secondFactorControl: secondFactorForm.control,
    secondFactorErrors: secondFactorForm.formState.errors,
    pending2FA,
    setPending2FA,
    loading,
    errorMessage,
    setErrorMessage,
    onSignInPress,
    onVerify2FAPress,
    onGoogleSignInPress,
  };
}
