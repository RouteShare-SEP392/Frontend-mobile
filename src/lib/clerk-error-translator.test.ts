import { translateClerkError } from './clerk-error-translator';

const clerkError = (code: string, message = '') => ({
  errors: [{ code, message, longMessage: message }],
});

describe('translateClerkError', () => {
  it('returns the fallback message when there is no error', () => {
    expect(translateClerkError(null, 'fallback')).toBe('fallback');
  });

  it('detects a network failure regardless of Clerk error code', () => {
    const result = translateClerkError({ message: 'Network request failed' }, 'fallback');
    expect(result).toContain('kết nối đến máy chủ');
  });

  it('detects a Google-only account trying to sign in with a password', () => {
    const result = translateClerkError(clerkError('strategy_for_user_invalid'), 'fallback');
    expect(result).toContain('Google');
  });

  it('detects an incorrect password', () => {
    const result = translateClerkError(clerkError('form_password_incorrect'), 'fallback');
    expect(result).toContain('Mật khẩu không chính xác');
  });

  it('detects an unknown account', () => {
    const result = translateClerkError(clerkError('form_identifier_not_found'), 'fallback');
    expect(result).toContain('Không tìm thấy tài khoản');
  });

  it('detects a duplicate email/phone on sign-up', () => {
    const result = translateClerkError(clerkError('form_identifier_exists'), 'fallback');
    expect(result).toContain('đã được đăng ký');
  });

  it('extracts the required length from a too-short password message', () => {
    const result = translateClerkError(
      clerkError('form_password_length_too_short', 'Password must be 10 characters or more.'),
      'fallback',
    );
    expect(result).toContain('10 ký tự');
  });

  it('detects a pwned/compromised password', () => {
    const result = translateClerkError(clerkError('form_password_pwned'), 'fallback');
    expect(result).toContain('phổ biến hoặc dễ đoán');
  });

  it('detects an incorrect OTP code', () => {
    const result = translateClerkError(clerkError('form_code_incorrect'), 'fallback');
    expect(result).toContain('không chính xác');
  });

  it('detects an expired verification code', () => {
    const result = translateClerkError(clerkError('verification_expired'), 'fallback');
    expect(result).toContain('hết hạn');
  });

  it('detects rate limiting', () => {
    const result = translateClerkError(clerkError('too_many_attempts'), 'fallback');
    expect(result).toContain('quá nhiều lần');
  });

  it('falls back to the provided message for an unrecognized error', () => {
    const result = translateClerkError(
      clerkError('some_unmapped_code', 'Something odd'),
      'fallback message',
    );
    expect(result).toBe('fallback message');
  });
});
