import {
  signInSchema,
  secondFactorSchema,
  signUpSchema,
  forgotPasswordNewPasswordSchema,
} from './auth.schemas';

describe('signInSchema', () => {
  it('accepts a short password — sign-in must not enforce the sign-up length rule', () => {
    // Regression test: an account created before any password-length rule
    // existed must still be able to sign in. Only sign-up should gate length.
    const result = signInSchema.safeParse({ identifier: 'user@example.com', password: 'short' });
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

  it('trims the identifier', () => {
    const result = signInSchema.safeParse({ identifier: '  user@example.com  ', password: 'x' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.identifier).toBe('user@example.com');
    }
  });
});

describe('secondFactorSchema', () => {
  it('accepts a 6-digit numeric code', () => {
    expect(secondFactorSchema.safeParse({ code: '123456' }).success).toBe(true);
  });

  it('rejects a code containing letters', () => {
    expect(secondFactorSchema.safeParse({ code: '12a456' }).success).toBe(false);
  });

  it('rejects an empty code', () => {
    expect(secondFactorSchema.safeParse({ code: '' }).success).toBe(false);
  });
});

describe('signUpSchema', () => {
  const base = {
    fullName: 'Nguyễn Văn A',
    emailAddress: 'user@example.com',
    password: 'password123',
  };

  it('accepts valid data without a phone number', () => {
    expect(signUpSchema.safeParse({ ...base, phoneNumber: '' }).success).toBe(true);
  });

  it('accepts a valid Vietnamese phone number', () => {
    expect(signUpSchema.safeParse({ ...base, phoneNumber: '+84912345678' }).success).toBe(true);
  });

  it('rejects an invalid phone number', () => {
    expect(signUpSchema.safeParse({ ...base, phoneNumber: 'not-a-phone' }).success).toBe(false);
  });

  it('rejects an invalid email', () => {
    expect(signUpSchema.safeParse({ ...base, emailAddress: 'not-an-email' }).success).toBe(false);
  });

  it('rejects a password shorter than 8 characters', () => {
    expect(signUpSchema.safeParse({ ...base, password: 'short' }).success).toBe(false);
  });
});

describe('forgotPasswordNewPasswordSchema', () => {
  it('accepts matching passwords of sufficient length', () => {
    const result = forgotPasswordNewPasswordSchema.safeParse({
      newPassword: 'newpassword1',
      confirmPassword: 'newpassword1',
    });
    expect(result.success).toBe(true);
  });

  it('rejects mismatched passwords and flags confirmPassword', () => {
    const result = forgotPasswordNewPasswordSchema.safeParse({
      newPassword: 'newpassword1',
      confirmPassword: 'different1',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['confirmPassword']);
    }
  });

  it('rejects a new password shorter than 8 characters', () => {
    const result = forgotPasswordNewPasswordSchema.safeParse({
      newPassword: 'short',
      confirmPassword: 'short',
    });
    expect(result.success).toBe(false);
  });
});
