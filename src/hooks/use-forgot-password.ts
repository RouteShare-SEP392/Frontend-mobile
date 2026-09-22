import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useMutation } from '@apollo/client/react';
import {
  REQUEST_FORGOT_PASSWORD_OTP,
  VERIFY_FORGOT_PASSWORD_OTP,
  RESET_PASSWORD,
} from '@/graphql/mutations/auth.mutations';
import {
  forgotPasswordEmailSchema,
  forgotPasswordOtpSchema,
  forgotPasswordNewPasswordSchema,
  type ForgotPasswordEmailFormValues,
  type ForgotPasswordOtpFormValues,
  type ForgotPasswordNewPasswordFormValues,
} from '@/lib/validation/auth.schemas';

export function useForgotPassword() {
  const router = useRouter();
  const [requestOtpMutation] = useMutation<any>(REQUEST_FORGOT_PASSWORD_OTP);
  const [verifyOtpMutation] = useMutation<any>(VERIFY_FORGOT_PASSWORD_OTP);
  const [resetPasswordMutation] = useMutation<any>(RESET_PASSWORD);

  // 1 = Email, 2 = 6-digit OTP, 3 = New Password
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Form 1: Email
  const emailForm = useForm<ForgotPasswordEmailFormValues>({
    resolver: zodResolver(forgotPasswordEmailSchema),
    defaultValues: { email: '' },
  });

  // Form 2: 6-digit OTP
  const otpForm = useForm<ForgotPasswordOtpFormValues>({
    resolver: zodResolver(forgotPasswordOtpSchema),
    defaultValues: { otp: '' },
  });

  // Form 3: New Password
  const newPasswordForm = useForm<ForgotPasswordNewPasswordFormValues>({
    resolver: zodResolver(forgotPasswordNewPasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });

  // Cooldown timer for resending OTP
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  // Step 1: Request OTP to Email
  const onRequestReset = emailForm.handleSubmit(async ({ email }) => {
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanEmail = email.trim().toLowerCase();

    try {
      const { data } = await requestOtpMutation({
        variables: { email: cleanEmail },
      });

      if (data?.requestForgotPasswordOtp?.success) {
        setSubmittedEmail(cleanEmail);
        setStep(2);
        setResendCooldown(data.requestForgotPasswordOtp.cooldownSeconds || 60);
        setSuccessMessage(
          data.requestForgotPasswordOtp.message || 'Mã xác thực đã được gửi tới email của bạn.',
        );
      }
    } catch (err: any) {
      console.error('Request Forgot Password Error:', err);
      const msg =
        err.graphQLErrors?.[0]?.message ||
        err.message ||
        'Không thể gửi mã xác thực. Vui lòng kiểm tra lại email.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  });

  // Step 2: Verify 6-digit OTP
  const onVerifyOtp = otpForm.handleSubmit(async ({ otp }) => {
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const { data } = await verifyOtpMutation({
        variables: {
          email: submittedEmail,
          otp: otp.trim(),
        },
      });

      const res = data?.verifyForgotPasswordOtp;
      if (res?.success && res?.resetToken) {
        setResetToken(res.resetToken);
        setStep(3);
        setSuccessMessage(
          res.message || 'Xác thực mã OTP thành công. Vui lòng thiết lập mật khẩu mới.',
        );
      }
    } catch (err: any) {
      console.error('Verify OTP Error:', err);
      const msg =
        err.graphQLErrors?.[0]?.message ||
        err.message ||
        'Mã xác thực OTP không chính xác hoặc đã hết hạn.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  });

  // Step 3: Submit New Password
  const onResetPassword = newPasswordForm.handleSubmit(async ({ newPassword }) => {
    if (!resetToken) {
      setErrorMessage('Phiên làm việc đã hết hạn. Vui lòng thử lại từ bước đầu tiên.');
      setStep(1);
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const { data: res } = await resetPasswordMutation({
        variables: {
          input: {
            resetToken,
            newPassword,
          },
        },
      });

      if (res?.resetPassword?.success) {
        setSuccessMessage('Đặt lại mật khẩu thành công! Đang chuyển hướng...');
        setTimeout(() => {
          router.replace('/(auth)/sign-in');
        }, 1500);
      }
    } catch (err: any) {
      console.error('Reset Password Error:', err);
      const msg =
        err.graphQLErrors?.[0]?.message ||
        err.message ||
        'Không thể đặt lại mật khẩu. Vui lòng thử lại.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  });

  // Resend OTP in Step 2
  const onResendOtp = async () => {
    if (!submittedEmail || resendCooldown > 0) return;
    setLoading(true);
    setErrorMessage(null);
    try {
      const { data } = await requestOtpMutation({
        variables: { email: submittedEmail },
      });
      if (data?.requestForgotPasswordOtp?.success) {
        setResendCooldown(60);
        setSuccessMessage('Mã xác thực mới đã được gửi tới email của bạn.');
      }
    } catch (err: any) {
      setErrorMessage(err.graphQLErrors?.[0]?.message || err.message || 'Không thể gửi lại mã.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    if (step === 2) {
      setStep(1);
    } else if (step === 3) {
      setStep(2);
    } else {
      router.back();
    }
  };

  return {
    step,
    setStep,
    handleBack,
    emailControl: emailForm.control,
    emailErrors: emailForm.formState.errors,
    otpControl: otpForm.control,
    otpErrors: otpForm.formState.errors,
    newPasswordControl: newPasswordForm.control,
    newPasswordErrors: newPasswordForm.formState.errors,
    submittedEmail,
    loading,
    errorMessage,
    setErrorMessage,
    successMessage,
    resendCooldown,
    onRequestReset,
    onVerifyOtp,
    onResetPassword,
    onResendOtp,
  };
}
