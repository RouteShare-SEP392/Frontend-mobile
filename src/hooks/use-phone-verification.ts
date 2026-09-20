import { useState, useEffect } from 'react';
import { useMutation } from '@apollo/client/react';
import {
  REQUEST_PHONE_VERIFICATION_OTP,
  VERIFY_PHONE,
} from '@/graphql/mutations/auth.mutations';
import { useAuth, User } from '@/context/auth.context';

export function usePhoneVerification() {
  const { updateUserData } = useAuth();

  const [requestOtpMutation, { loading: isSendingOtp }] = useMutation<any>(
    REQUEST_PHONE_VERIFICATION_OTP,
  );
  const [verifyPhoneMutation, { loading: isVerifying }] = useMutation<any>(VERIFY_PHONE);

  const [cooldown, setCooldown] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Countdown timer for resend OTP cooldown
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  /**
   * Request OTP SMS for phone number
   */
  const requestOtp = async (phone: string): Promise<boolean> => {
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await requestOtpMutation({
        variables: { phone },
      });

      const data = response.data?.requestPhoneVerificationOtp;
      if (data?.success) {
        setSuccessMessage(data.message);
        setCooldown(data.cooldownSeconds || 60);
        return true;
      } else {
        setErrorMessage(data?.message || 'Không thể gửi mã OTP. Vui lòng thử lại.');
        return false;
      }
    } catch (err: any) {
      const msg =
        err?.graphQLErrors?.[0]?.message ||
        err?.message ||
        'Có lỗi xảy ra khi gửi mã xác thực OTP.';
      setErrorMessage(msg);
      return false;
    }
  };

  /**
   * Verify 6-digit OTP and update user profile
   */
  const verifyPhone = async (phone: string, otp: string): Promise<User | null> => {
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await verifyPhoneMutation({
        variables: { phone, otp },
      });

      const updatedUser = response.data?.verifyPhone;
      if (updatedUser) {
        updateUserData(updatedUser);
        setSuccessMessage('Xác thực số điện thoại thành công!');
        return updatedUser;
      } else {
        setErrorMessage('Xác thực thất bại. Vui lòng thử lại.');
        return null;
      }
    } catch (err: any) {
      const msg =
        err?.graphQLErrors?.[0]?.message ||
        err?.message ||
        'Mã xác thực không đúng hoặc đã hết hạn.';
      setErrorMessage(msg);
      return null;
    }
  };

  return {
    requestOtp,
    verifyPhone,
    isSendingOtp,
    isVerifying,
    cooldown,
    errorMessage,
    successMessage,
    clearMessages: () => {
      setErrorMessage(null);
      setSuccessMessage(null);
    },
  };
}
