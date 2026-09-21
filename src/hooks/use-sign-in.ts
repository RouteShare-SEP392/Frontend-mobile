import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/auth.context';
import { useGoogleOAuth } from '@/hooks/use-google-oauth';
import { signInSchema, type SignInFormValues } from '@/lib/validation/auth.schemas';

export function useSignIn() {
  const router = useRouter();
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
      await signIn(identifier.trim(), password);
      router.replace('/(tabs)');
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
