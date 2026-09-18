import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useSignUp as useClerkSignUp } from '@clerk/clerk-expo';
import { useMutation } from '@apollo/client/react';
import { SYNC_CURRENT_USER } from '@/graphql/mutations/auth.mutations';
import { translateClerkError } from '@/lib/clerk-error-translator';

/**
 * Owns the 2-step sign-up flow (create account -> verify email OTP) so the
 * `app/(auth)/sign-up.tsx` route only has to render UI from this hook's state.
 */
export function useSignUp() {
  const router = useRouter();
  const { signUp, setActive, isLoaded } = useClerkSignUp();
  const [syncCurrentUser] = useMutation<any>(SYNC_CURRENT_USER);

  const [fullName, setFullName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Step 1: Create user with Clerk
  const onSignUpPress = async () => {
    if (!isLoaded || !signUp) return;

    if (password.length < 8) {
      setErrorMessage('Mật khẩu phải có ít nhất 8 ký tự.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const nameParts = fullName.trim().split(' ').filter(Boolean);
      const firstName = nameParts.length > 1 ? nameParts.slice(0, -1).join(' ') : nameParts[0] || '';
      const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';

      const signUpParams: any = {
        emailAddress: emailAddress.trim(),
        password,
      };

      if (firstName) {
        signUpParams.firstName = firstName;
      }
      if (lastName) {
        signUpParams.lastName = lastName;
      }
      if (fullName.trim()) {
        signUpParams.unsafeMetadata = { fullName: fullName.trim() };
      }

      if (phoneNumber.trim()) {
        signUpParams.phoneNumber = phoneNumber.trim();
      }

      await signUp.create(signUpParams);

      // Send OTP verification code
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setPendingVerification(true);
    } catch (err: any) {
      console.error('Sign up error:', err);
      setErrorMessage(
        translateClerkError(err, 'Đăng ký không thành công. Vui lòng kiểm tra lại thông tin.')
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const onVerifyPress = async () => {
    if (!isLoaded || !signUp) return;

    setLoading(true);
    setErrorMessage(null);

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code: code.trim(),
      });

      if (completeSignUp.status === 'complete') {
        await setActive({ session: completeSignUp.createdSessionId });

        // Persist password to PostgreSQL RDS
        try {
          const sessionToken =
            (await (signUp as any).createdSession?.getToken()) || null;
          await syncCurrentUser({
            variables: {
              token: sessionToken,
              password: password.trim(),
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
      setErrorMessage(
        translateClerkError(err, 'Mã xác thực không hợp lệ. Vui lòng thử lại.')
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    fullName,
    setFullName,
    emailAddress,
    setEmailAddress,
    phoneNumber,
    setPhoneNumber,
    password,
    setPassword,
    pendingVerification,
    setPendingVerification,
    code,
    setCode,
    loading,
    errorMessage,
    setErrorMessage,
    onSignUpPress,
    onVerifyPress,
  };
}
