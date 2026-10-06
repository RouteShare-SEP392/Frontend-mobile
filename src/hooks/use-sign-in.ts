import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/context/auth.context';
import { useGoogleOAuth } from '@/hooks/use-google-oauth';
import { signInSchema, type SignInFormValues } from '@/lib/validation/auth.schemas';

export function useSignIn() {
  const { signIn } = useAuth();
  const { signInWithGoogle, loading: googleLoading, errorMessage: googleError } = useGoogleOAuth();

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const form = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { identifier: '', password: '' },
  });

  const onSignInPress = form.handleSubmit(async ({ identifier, password }) => {
    setLoading(true);
    setErrorMessage(null);

    try {
      // NavigationGuard (app/_layout.tsx) redirects to /(tabs) reactively
      // once isAuthenticated flips true — an explicit replace() here would
      // race it and can corrupt the navigator state.
      await signIn(identifier.trim(), password);
    } catch (err: any) {
      console.error('Sign In Error:', err);
      const msg =
        err.graphQLErrors?.[0]?.message ||
        err.message ||
        'Đăng nhập không thành công. Vui lòng kiểm tra lại thông tin.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  });

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    const result = await signInWithGoogle();
    if (!result.ok && result.errorMessage) {
      setErrorMessage(result.errorMessage);
    }
  };

  return {
    control: form.control,
    formErrors: form.formState.errors,
    loading: loading || googleLoading,
    errorMessage: errorMessage || googleError,
    setErrorMessage,
    onSignInPress,
    handleGoogleSignIn,
  };
}
