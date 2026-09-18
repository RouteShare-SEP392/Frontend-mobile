import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useSignUp as useClerkSignUp } from '@clerk/clerk-expo';
import { useMutation } from '@apollo/client/react';
import { SYNC_CURRENT_USER } from '@/graphql/mutations/auth.mutations';
import { translateClerkError } from '@/lib/clerk-error-translator';
import {
  signUpSchema,
  signUpOtpSchema,
  type SignUpFormValues,
  type SignUpOtpFormValues,
} from '@/lib/validation/auth.schemas';

/**
 * Owns the 2-step sign-up flow (create account -> verify email OTP) so the
 * `app/(auth)/sign-up.tsx` route only has to render UI from this hook's state.
 */
export function useSignUp() {
  const router = useRouter();
  const { signUp, setActive, isLoaded } = useClerkSignUp();
  const [syncCurrentUser] = useMutation<any>(SYNC_CURRENT_USER);

  const [pendingVerification, setPendingVerification] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Kept outside the form (not via watch()) for display ("Nhập mã xác thực gửi
  // đến {email}") and the RDS sync call — react-hook-form's watch() returns
  // unstable values that React Compiler can't memoize safely.
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [submittedPassword, setSubmittedPassword] = useState('');

  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { fullName: '', emailAddress: '', phoneNumber: '', password: '' },
  });

  const otpForm = useForm<SignUpOtpFormValues>({
    resolver: zodResolver(signUpOtpSchema),
    defaultValues: { code: '' },
  });

  // Step 1: Create user with Clerk
  const onSignUpPress = form.handleSubmit(
    async ({ fullName, emailAddress, phoneNumber, password }) => {
      if (!isLoaded || !signUp) return;

      setLoading(true);
      setErrorMessage(null);

      try {
        const trimmedFullName = fullName?.trim() ?? '';
        const nameParts = trimmedFullName.split(' ').filter(Boolean);
        const firstName =
          nameParts.length > 1 ? nameParts.slice(0, -1).join(' ') : nameParts[0] || '';
        const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';

        const signUpParams: any = {
          emailAddress,
          password,
        };

        if (firstName) {
          signUpParams.firstName = firstName;
        }
        if (lastName) {
          signUpParams.lastName = lastName;
        }
        if (trimmedFullName) {
          signUpParams.unsafeMetadata = { fullName: trimmedFullName };
        }
        if (phoneNumber) {
          signUpParams.phoneNumber = phoneNumber;
        }

        await signUp.create(signUpParams);

        // Send OTP verification code
        await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
        setSubmittedEmail(emailAddress);
        setSubmittedPassword(password);
        setPendingVerification(true);
      } catch (err: any) {
        console.warn('[RouteShare Auth]: Sign up error handled:', err?.message || err);
        const translated = translateClerkError(
          err,
          'Đăng ký không thành công. Vui lòng kiểm tra lại thông tin.',
        );
        setErrorMessage(translated);

        // Highlight directly under the invalid field
        const firstError = err?.errors?.[0];
        const paramName = (
          firstError?.meta?.paramName ||
          firstError?.paramName ||
          ''
        ).toLowerCase();
        const code = (firstError?.code || '').toLowerCase();

        if (
          paramName === 'email_address' ||
          code.includes('email') ||
          code === 'form_identifier_exists'
        ) {
          form.setError('emailAddress', { type: 'manual', message: translated });
        } else if (paramName === 'password' || code.includes('password')) {
          form.setError('password', { type: 'manual', message: translated });
        } else if (paramName === 'phone_number' || code.includes('phone')) {
          form.setError('phoneNumber', { type: 'manual', message: translated });
        }
      } finally {
        setLoading(false);
      }
    },
  );

  // Step 2: Verify OTP
  const onVerifyPress = otpForm.handleSubmit(async ({ code }) => {
    if (!isLoaded || !signUp) return;

    setLoading(true);
    setErrorMessage(null);

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({ code });

      if (completeSignUp.status === 'complete') {
        await setActive({ session: completeSignUp.createdSessionId });

        // Persist password to PostgreSQL RDS
        try {
          const sessionToken = (await (signUp as any).createdSession?.getToken()) || null;
          await syncCurrentUser({
            variables: {
              token: sessionToken,
              password: submittedPassword,
            },
          });
        } catch (syncErr) {
          console.warn('[RouteShare Sync Warning]: Could not persist password to RDS:', syncErr);
        }

        router.replace('/(tabs)');
      } else {
        console.log('Verification result:', completeSignUp);
        setErrorMessage('Xác thực chưa hoàn tất. Vui lòng thử lại.');
      }
    } catch (err: any) {
      setErrorMessage(translateClerkError(err, 'Mã xác thực không hợp lệ. Vui lòng thử lại.'));
    } finally {
      setLoading(false);
    }
  });

  return {
    control: form.control,
    formErrors: form.formState.errors,
    emailAddress: submittedEmail,
    otpControl: otpForm.control,
    otpErrors: otpForm.formState.errors,
    pendingVerification,
    setPendingVerification,
    loading,
    errorMessage,
    setErrorMessage,
    onSignUpPress,
    onVerifyPress,
  };
}
