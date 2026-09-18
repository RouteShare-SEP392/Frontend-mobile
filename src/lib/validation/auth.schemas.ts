import { z } from 'zod';

const otpCodeSchema = z
  .string()
  .trim()
  .min(1, 'Vui lòng nhập mã xác thực OTP.')
  .regex(/^\d+$/, 'Mã xác thực chỉ gồm chữ số.');

/**
 * Sign-in only requires non-empty fields — Clerk's own backend is the source
 * of truth for whether the password is correct. A min-length gate here would
 * wrongly lock out accounts whose password predates any length rule.
 */
export const signInSchema = z.object({
  identifier: z.string().trim().min(1, 'Vui lòng nhập email hoặc số điện thoại.'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu.'),
});
export type SignInFormValues = z.infer<typeof signInSchema>;

export const secondFactorSchema = z.object({
  code: otpCodeSchema,
});
export type SecondFactorFormValues = z.infer<typeof secondFactorSchema>;

export const signUpSchema = z.object({
  fullName: z.string().trim().optional(),
  emailAddress: z.string().trim().min(1, 'Vui lòng nhập email.').email('Email không hợp lệ.'),
  phoneNumber: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || /^\+?\d{9,15}$/.test(value), {
      message: 'Số điện thoại không hợp lệ (VD: +84912345678).',
    }),
  password: z.string().min(8, 'Mật khẩu phải có ít nhất 8 ký tự.'),
});
export type SignUpFormValues = z.infer<typeof signUpSchema>;

export const signUpOtpSchema = z.object({
  code: otpCodeSchema,
});
export type SignUpOtpFormValues = z.infer<typeof signUpOtpSchema>;

export const forgotPasswordEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập địa chỉ email của bạn.')
    .email('Email không hợp lệ.'),
});
export type ForgotPasswordEmailFormValues = z.infer<typeof forgotPasswordEmailSchema>;

export const forgotPasswordOtpSchema = z.object({
  code: otpCodeSchema,
});
export type ForgotPasswordOtpFormValues = z.infer<typeof forgotPasswordOtpSchema>;

export const forgotPasswordNewPasswordSchema = z
  .object({
    newPassword: z.string().min(8, 'Mật khẩu mới phải có ít nhất 8 ký tự.'),
    confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu mới.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp với mật khẩu mới.',
    path: ['confirmPassword'],
  });
export type ForgotPasswordNewPasswordFormValues = z.infer<typeof forgotPasswordNewPasswordSchema>;
