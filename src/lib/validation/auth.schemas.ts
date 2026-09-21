import { z } from 'zod';

export const otpCodeSchema = z
  .string()
  .trim()
  .min(1, 'Vui lòng nhập mã xác thực OTP.')
  .regex(/^\d{6}$/, 'Mã xác thực phải gồm đúng 6 chữ số.');

export const signInSchema = z.object({
  identifier: z.string().trim().min(1, 'Vui lòng nhập email hoặc số điện thoại.'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu.'),
});
export type SignInFormValues = z.infer<typeof signInSchema>;

export const signUpSchema = z
  .object({
    fullName: z.string().trim().min(1, 'Vui lòng nhập họ và tên.'),
    email: z.string().trim().min(1, 'Vui lòng nhập email.').email('Email không hợp lệ.'),
    password: z.string().min(8, 'Mật khẩu phải có ít nhất 8 ký tự.'),
    confirmPassword: z.string().min(1, 'Vui lòng nhập lại mật khẩu.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp.',
    path: ['confirmPassword'],
  });
export type SignUpFormValues = z.infer<typeof signUpSchema>;

export const signUpOtpSchema = z.object({
  code: otpCodeSchema,
});
export type SignUpOtpFormValues = z.infer<typeof signUpOtpSchema>;

export const googleOnboardingSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập số điện thoại.')
    .regex(/^\+?[0-9]{9,15}$/, 'Số điện thoại không hợp lệ (VD: 0912345678).'),
  otp: otpCodeSchema,
});
export type GoogleOnboardingFormValues = z.infer<typeof googleOnboardingSchema>;

export const forgotPasswordEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập địa chỉ email của bạn.')
    .email('Email không hợp lệ.'),
});
export type ForgotPasswordEmailFormValues = z.infer<typeof forgotPasswordEmailSchema>;

export const forgotPasswordOtpSchema = z.object({
  otp: otpCodeSchema,
});
export type ForgotPasswordOtpFormValues = z.infer<typeof forgotPasswordOtpSchema>;

export const forgotPasswordNewPasswordSchema = z
  .object({
    newPassword: z.string().min(8, 'Mật khẩu mới phải có ít nhất 8 ký tự.'),
    confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu mới.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp.',
    path: ['confirmPassword'],
  });
export type ForgotPasswordNewPasswordFormValues = z.infer<typeof forgotPasswordNewPasswordSchema>;

export const forgotPasswordResetSchema = z
  .object({
    email: z.string().trim().email('Email không hợp lệ.'),
    otp: otpCodeSchema,
    newPassword: z.string().min(8, 'Mật khẩu mới phải có ít nhất 8 ký tự.'),
    confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu mới.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp với mật khẩu mới.',
    path: ['confirmPassword'],
  });
export type ForgotPasswordResetFormValues = z.infer<typeof forgotPasswordResetSchema>;

export const phoneVerificationSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập số điện thoại.')
    .regex(
      /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/,
      'Số điện thoại không đúng định dạng di động Việt Nam (VD: 0912345678).',
    ),
});
export type PhoneVerificationFormValues = z.infer<typeof phoneVerificationSchema>;

export const phoneOtpVerificationSchema = z.object({
  otp: otpCodeSchema,
});
export type PhoneOtpVerificationFormValues = z.infer<typeof phoneOtpVerificationSchema>;
