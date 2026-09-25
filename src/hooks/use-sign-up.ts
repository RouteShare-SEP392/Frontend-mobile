import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@apollo/client/react';
import { useAuth } from '@/context/auth.context';
import { REQUEST_REGISTER_OTP } from '@/graphql/mutations/auth.mutations';
import {
  signUpSchema,
  signUpOtpSchema,
  type SignUpFormValues,
  type SignUpOtpFormValues,
} from '@/lib/validation/auth.schemas';

export function useSignUp() {
  const { signUp } = useAuth();
  const [requestRegisterOtpMutation] = useMutation<any>(REQUEST_REGISTER_OTP);

  // step: 1 = Form, 2 = OTP verification
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [formData, setFormData] = useState<SignUpFormValues | null>(null);

  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const otpForm = useForm<SignUpOtpFormValues>({
    resolver: zodResolver(signUpOtpSchema),
    defaultValues: { code: '' },
  });

  // Countdown timer for resend OTP
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  // Step 1: Validate form & Request OTP from backend
  const onSignUpPress = form.handleSubmit(async (data) => {
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanEmail = data.email.trim().toLowerCase();

    try {
      const { data: res } = await requestRegisterOtpMutation({
        variables: { email: cleanEmail },
      });

      if (res?.requestRegisterOtp?.success) {
        setFormData(data);
        setStep(2);
        setResendCooldown(res.requestRegisterOtp.cooldownSeconds || 60);
        setSuccessMessage(res.requestRegisterOtp.message);
      }
    } catch (err: any) {
      console.error('Request Register OTP Error:', err);
      const msg =
        err.graphQLErrors?.[0]?.message ||
        err.message ||
        'Không thể gửi mã xác thực. Vui lòng kiểm tra lại email.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  });

  // Step 2: Submit OTP & Complete Registration
  const onVerifyOtpPress = otpForm.handleSubmit(async ({ code }) => {
    if (!formData) return;

    setLoading(true);
    setErrorMessage(null);

    try {
      // NavigationGuard (app/_layout.tsx) redirects to /(tabs) reactively
      // once isAuthenticated flips true — an explicit replace() here would
      // race it and can corrupt the navigator state.
      await signUp({
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        otp: code.trim(),
      });
    } catch (err: any) {
      console.error('Verify Register OTP Error:', err);
      const msg =
        err.graphQLErrors?.[0]?.message ||
        err.message ||
        'Mã xác thực không hợp lệ hoặc đã hết hạn.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  });

  // Resend OTP
  const onResendOtp = async () => {
    if (!formData || resendCooldown > 0) return;

    setLoading(true);
    setErrorMessage(null);
    try {
      const { data: res } = await requestRegisterOtpMutation({
        variables: { email: formData.email.trim().toLowerCase() },
      });
      if (res?.requestRegisterOtp?.success) {
        setResendCooldown(60);
        setSuccessMessage('Mã xác thực mới đã được gửi tới email của bạn.');
      }
    } catch (err: any) {
      const msg = err.graphQLErrors?.[0]?.message || err.message || 'Không thể gửi lại mã OTP.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return {
    step,
    setStep,
    control: form.control,
    formErrors: form.formState.errors,
    otpControl: otpForm.control,
    otpErrors: otpForm.formState.errors,
    loading,
    errorMessage,
    setErrorMessage,
    successMessage,
    resendCooldown,
    submittedEmail: formData?.email || '',
    onSignUpPress,
    onVerifyOtpPress,
    onResendOtp,
  };
}
