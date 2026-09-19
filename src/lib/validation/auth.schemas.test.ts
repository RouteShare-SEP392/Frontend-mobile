import {
  signInSchema,
  signUpSchema,
  signUpOtpSchema,
  googleOnboardingSchema,
  forgotPasswordResetSchema,
} from './auth.schemas';

describe('signInSchema', () => {
  it('accepts valid identifier and password', () => {
    const result = signInSchema.safeParse({ identifier: 'user@example.com', password: 'password123' });
    expect(result.success).toBe(true);
  });

  it('rejects an empty identifier', () => {
    const result = signInSchema.safeParse({ identifier: '', password: 'anything' });
    expect(result.success).toBe(false);
  });

  it('rejects an empty password', () => {
    const result = signInSchema.safeParse({ identifier: 'user@example.com', password: '' });
    expect(result.success).toBe(false);
  });
});

describe('signUpOtpSchema', () => {
  it('accepts a 6-digit numeric code', () => {
    expect(signUpOtpSchema.safeParse({ code: '123456' }).success).toBe(true);
  });

  it('rejects a code containing letters', () => {
    expect(signUpOtpSchema.safeParse({ code: '12a456' }).success).toBe(false);
  });

  it('rejects a code with less than 6 digits', () => {
    expect(signUpOtpSchema.safeParse({ code: '12345' }).success).toBe(false);
  });
});

describe('signUpSchema', () => {
  const base = {
    fullName: 'Nguyễn Văn A',
    email: 'user@example.com',
    password: 'password123',
    confirmPassword: 'password123',
  };

  it('accepts valid sign up data', () => {
    expect(signUpSchema.safeParse(base).success).toBe(true);
  });

  it('rejects an empty full name', () => {
    expect(signUpSchema.safeParse({ ...base, fullName: '   ' }).success).toBe(false);
  });

  it('rejects an invalid email', () => {
    expect(signUpSchema.safeParse({ ...base, email: 'not-an-email' }).success).toBe(false);
  });

  it('rejects a password shorter than 8 characters', () => {
    expect(signUpSchema.safeParse({ ...base, password: 'short', confirmPassword: 'short' }).success).toBe(false);
  });

  it('rejects mismatched passwords', () => {
    expect(
      signUpSchema.safeParse({ ...base, password: 'password123', confirmPassword: 'different123' }).success,
    ).toBe(false);
  });
});

describe('googleOnboardingSchema', () => {
  it('accepts a valid phone and 6-digit OTP', () => {
    expect(googleOnboardingSchema.safeParse({ phone: '0912345678', otp: '123456' }).success).toBe(true);
  });

  it('rejects an invalid phone', () => {
    expect(googleOnboardingSchema.safeParse({ phone: 'abc', otp: '123456' }).success).toBe(false);
  });
});

describe('forgotPasswordResetSchema', () => {
  it('accepts matching passwords and valid OTP', () => {
    const result = forgotPasswordResetSchema.safeParse({
      email: 'user@example.com',
      otp: '123456',
      newPassword: 'newpassword1',
      confirmPassword: 'newpassword1',
    });
    expect(result.success).toBe(true);
  });

  it('rejects mismatched passwords', () => {
    const result = forgotPasswordResetSchema.safeParse({
      email: 'user@example.com',
      otp: '123456',
      newPassword: 'newpassword1',
      confirmPassword: 'different1',
    });
    expect(result.success).toBe(false);
  });
});
