/**
 * Bộ dịch lỗi thân thiện sang tiếng Việt 100% cho RouteShare (Clerk + Backend GraphQL).
 */
export function translateClerkError(
  err: any,
  fallbackMessage: string = 'Đã có lỗi xảy ra. Vui lòng thử lại.',
): string {
  if (!err) return fallbackMessage;

  // 1. Kiểm tra lỗi mạng / kết nối
  const rawErrorMessage = (err?.message || '').toLowerCase();
  if (
    rawErrorMessage.includes('network request failed') ||
    rawErrorMessage.includes('failed to fetch') ||
    rawErrorMessage.includes('networkerror')
  ) {
    return 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại đường truyền Internet.';
  }

  // 2. Trích xuất mã lỗi và thông điệp từ Clerk errors array
  const firstError = err?.errors?.[0];
  const code = (firstError?.code || '').toLowerCase();
  const rawMsg = (firstError?.longMessage || firstError?.message || '').toLowerCase();

  // 3. Trường hợp: Tài khoản đã đăng ký bằng Google OAuth nhưng cố nhập email + mật khẩu
  if (
    code === 'strategy_for_user_invalid' ||
    rawMsg.includes('verification strategy is not valid') ||
    rawMsg.includes('strategy is not valid for this account')
  ) {
    return 'Email này đã được đăng ký bằng tài khoản Google. Vui lòng nhấn nút "Tiếp tục với Google" ở trên để đăng nhập.';
  }

  // 4. Trường hợp: Sai mật khẩu
  if (
    code === 'form_password_incorrect' ||
    rawMsg.includes('password was incorrect') ||
    rawMsg.includes('incorrect password')
  ) {
    return 'Mật khẩu không chính xác. Vui lòng kiểm tra lại.';
  }

  // 5. Trường hợp: Không tìm thấy tài khoản (chưa đăng ký)
  if (
    code === 'form_identifier_not_found' ||
    rawMsg.includes("couldn't find your account") ||
    rawMsg.includes('identifier is not valid') ||
    rawMsg.includes('user not found')
  ) {
    return 'Không tìm thấy tài khoản với email hoặc số điện thoại này. Bạn có thể nhấn "Đăng ký ngay" bên dưới.';
  }

  // 6. Trường hợp: Email / SĐT đã được sử dụng
  const paramName = (firstError?.meta?.paramName || firstError?.paramName || '').toLowerCase();
  if (
    code === 'form_identifier_exists' ||
    code === 'email_address_exists' ||
    code === 'phone_number_exists' ||
    rawMsg.includes('that email address is taken') ||
    rawMsg.includes('already exists') ||
    rawMsg.includes('identifier has already been taken')
  ) {
    if (paramName === 'email_address' || rawMsg.includes('email')) {
      return 'Email này đã được đăng ký. Vui lòng đăng nhập hoặc sử dụng email khác.';
    }
    if (paramName === 'phone_number' || rawMsg.includes('phone')) {
      return 'Số điện thoại này đã được đăng ký. Vui lòng sử dụng số điện thoại khác.';
    }
    return 'Email hoặc số điện thoại này đã được đăng ký. Vui lòng đăng nhập hoặc sử dụng tài khoản khác.';
  }

  // 7. Trường hợp: Mật khẩu chưa đủ độ dài yêu cầu
  if (
    code === 'form_password_length_too_short' ||
    rawMsg.includes('characters or more') ||
    rawMsg.includes('too short')
  ) {
    const match = rawMsg.match(/(\d+)\s+characters/);
    const minChars = match ? match[1] : '8';
    if (minChars !== '8') {
      return `Mật khẩu cần tối thiểu ${minChars} ký tự (do Clerk Dashboard đang đặt ${minChars} ký tự). Vui lòng vào Clerk Dashboard chỉnh về 8 ký tự hoặc nhập đủ ${minChars} ký tự.`;
    }
    return 'Mật khẩu phải có ít nhất 8 ký tự.';
  }

  // 8. Trường hợp: Mật khẩu quá phổ biến (HaveIBeenPwned)
  if (
    code === 'form_password_pwned' ||
    rawMsg.includes('data breach') ||
    rawMsg.includes('compromised') ||
    rawMsg.includes('pwned')
  ) {
    return 'Mật khẩu này quá phổ biến hoặc dễ đoán (như 12345678). Bạn chỉ cần đặt mật khẩu 8 ký tự bất kỳ, tránh các dãy số liên tiếp.';
  }

  // 8b. Trường hợp: Mật khẩu chưa đáp ứng độ phức tạp yêu cầu từ Clerk
  if (
    code === 'form_password_validation_failed' ||
    code === 'form_password_not_strong_enough' ||
    rawMsg.includes('password must contain') ||
    rawMsg.includes('not meet the criteria')
  ) {
    const needsNumber = rawMsg.includes('number') || rawMsg.includes('digit');
    const needsUpper = rawMsg.includes('uppercase');
    const needsSpecial = rawMsg.includes('special') || rawMsg.includes('symbol');
    if (needsNumber && needsUpper) {
      return 'Mật khẩu cần chứa ít nhất 1 chữ in hoa và 1 chữ số.';
    }
    if (needsNumber) {
      return 'Mật khẩu cần chứa ít nhất 1 chữ số.';
    }
    if (needsUpper) {
      return 'Mật khẩu cần chứa ít nhất 1 chữ cái in hoa.';
    }
    if (needsSpecial) {
      return 'Mật khẩu cần chứa ít nhất 1 ký tự đặc biệt.';
    }
    return 'Mật khẩu chưa đáp ứng tiêu chuẩn an toàn. Vui lòng kết hợp chữ và số.';
  }

  // 9. Trường hợp: Mã OTP không chính xác
  if (
    code === 'form_code_incorrect' ||
    rawMsg.includes('incorrect code') ||
    rawMsg.includes('code is incorrect')
  ) {
    return 'Mã xác thực OTP không chính xác. Vui lòng kiểm tra lại.';
  }

  // 10. Trường hợp: Mã OTP hết hạn
  if (
    code === 'verification_expired' ||
    rawMsg.includes('verification expired') ||
    rawMsg.includes('expired')
  ) {
    return 'Mã xác thực đã hết hạn. Vui lòng nhấn gửi lại mã mới.';
  }

  // 11. Trường hợp: Clerk Bot Protection (Cloudflare Turnstile CAPTCHA)
  if (code === 'captcha_missing_token') {
    return 'Vui lòng thử đăng nhập nhanh bằng tài khoản Google hoặc thử lại sau ít phút.';
  }

  // 12. Trường hợp: Định dạng email/sđt không hợp lệ
  if (
    code === 'form_param_format_invalid' ||
    rawMsg.includes('invalid email') ||
    rawMsg.includes('invalid phone') ||
    rawMsg.includes('format is invalid')
  ) {
    return 'Định dạng email hoặc số điện thoại không hợp lệ.';
  }

  // 13. Trường hợp: Thiếu thông tin bắt buộc
  if (code === 'form_param_nil' || rawMsg.includes('is required')) {
    return 'Vui lòng điền đầy đủ tất cả các thông tin được yêu cầu.';
  }

  // 14. Trường hợp: Thử lại quá nhiều lần (Rate Limit)
  if (
    code === 'too_many_attempts' ||
    rawMsg.includes('too many attempts') ||
    rawMsg.includes('rate limit')
  ) {
    return 'Bạn đã thao tác quá nhiều lần. Vui lòng đợi trong giây lát rồi thử lại.';
  }

  // 15. Trường hợp: Hủy hoặc từ chối OAuth
  if (
    code === 'oauth_access_denied' ||
    rawMsg.includes('access denied') ||
    rawMsg.includes('canceled')
  ) {
    return 'Bạn đã hủy đăng nhập bằng Google hoặc quyền truy cập bị từ chối.';
  }

  // 16. Trường hợp: Phiên đăng nhập đã tồn tại
  if (code === 'session_exists' || rawMsg.includes('session exists')) {
    return 'Bạn đã đăng nhập thành công. Đang tải trang chủ...';
  }

  // 17. Fallback thông minh: Nếu thông điệp tiếng Anh dài không xác định, trả về thông báo tiếng Việt lịch sự
  return fallbackMessage;
}
