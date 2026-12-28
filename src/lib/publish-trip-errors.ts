function errorMessages(error: unknown): string[] {
  const source = error as { errors?: unknown; graphQLErrors?: unknown; message?: unknown } | null;
  const candidates = source?.errors ?? source?.graphQLErrors ?? [{ message: source?.message }];
  return Array.isArray(candidates)
    ? candidates
        .map((item) => (item as { message?: unknown })?.message)
        .filter((m): m is string => typeof m === 'string')
    : [];
}

export function tripRouteError(error: unknown): { message: string; baselineInvalid: boolean } {
  const messages = errorMessages(error);
  for (const message of messages) {
    if (
      /^(Tuyến tham chiếu đã hết hiệu lực|Điểm xuất phát hoặc điểm đến đã thay đổi|Dữ liệu tuyến không hợp lệ)\. Vui lòng xác nhận lại tuyến\.$/.test(
        message,
      )
    )
      return { message, baselineInvalid: true };
    if (
      /^Điểm dừng \d+ cách tuyến khoảng \d+ m, vượt giới hạn \d+ m\. Vui lòng chọn lại\.$/.test(
        message,
      )
    )
      return { message, baselineInvalid: false };
  }
  // Chỉ hiển thị lỗi nghiệp vụ có mẫu tiếng Việt cố định; không forward SQL/stack/English.
  return {
    message: 'Không thể cập nhật tuyến qua điểm dừng. Vui lòng kiểm tra vị trí hoặc thử lại.',
    baselineInvalid: false,
  };
}

export const ACCOUNT_LOCK_PENDING_MESSAGE =
  'Tài khoản đang chờ khoá nên không thể tạo chuyến, nhận khách hoặc đặt chỗ mới.';

const publishBusinessMessages = new Set([
  ACCOUNT_LOCK_PENDING_MESSAGE,
  'Bạn đã hết điểm tuân thủ tài xế và chưa thể đăng chuyến mới. Xem Lịch sử vi phạm.',
  'Hồ sơ tài xế chưa được phê duyệt.',
  'Bạn chưa hoàn tất xác thực hồ sơ tài xế (CCCD & GPLX) để thực hiện hành động này.',
  'Bạn cần có ít nhất một phương tiện đã được duyệt (APPROVED) và đang hoạt động để đăng chuyến.',
  'Không tìm thấy thông tin phương tiện',
  'Bạn không sở hữu phương tiện này',
  'Phương tiện chưa được phê duyệt giấy tờ kiểm định',
  'Phương tiện này hiện đang ở trạng thái ngừng hoạt động',
  'Phương tiện không còn đủ điều kiện đăng chuyến.',
  'Thông tin phương tiện đã thay đổi. Vui lòng kiểm tra lại.',
  'Lịch đã thay đổi. Vui lòng tải lại.',
  'Lịch đã thay đổi. Vui lòng xem trước lại.',
  'Mã yêu cầu đã được dùng cho một thay đổi mẫu lịch khác.',
  'Bạn không có quyền truy cập lịch định kỳ này.',
  'Giới hạn điểm dừng đã thay đổi. Vui lòng chỉnh mẫu và xác nhận lại tuyến gốc.',
  'Tài xế hoặc phương tiện đã có chuyến khác; cần khoảng đệm 30 phút giữa các chuyến.',
  'Phương tiện xe máy chỉ cho phép mang theo tối đa balo nhỏ.',
  'Chỉ được đăng chuyến từ hôm nay đến hết 7 ngày tiếp theo.',
  'Chỉ được đăng hoặc tìm chuyến từ hôm nay đến hết 7 ngày tiếp theo.',
  'Lịch trình chuyến đi không hợp lệ.',
  'Không thể lưu chuyến đi. Vui lòng thử lại sau.',
  'Bạn chưa mở ví tài xế. Mở ví để đăng chuyến.',
  'Ví còn phí nền tảng chưa thanh toán. Mở Ví để kiểm tra khoản phí và nạp tiền.',
  'Số dư phí nền tảng đã hết. Nạp thêm để đăng chuyến mới.',
  'Tài xế hoặc phương tiện đã có chuyến đi khác trong khung giờ này (cần cách tối thiểu 30 phút giữa các chuyến để đảm bảo an toàn nghỉ ngơi)',
]);

/** Only recognized product errors may cross the UI boundary. */
export function publishTripError(error: unknown): { message: string; baselineInvalid: boolean } {
  const routeError = tripRouteError(error);
  if (routeError.baselineInvalid || errorMessages(error).includes(routeError.message))
    return routeError;
  for (const message of errorMessages(error)) {
    if (
      publishBusinessMessages.has(message) ||
      /^Cần có [\d.]+ đ trong ví để đăng chuyến \(phí nền tảng dự kiến: [\d.]+ đ\)\. Bạn cần nạp thêm [\d.]+ đ\.$/.test(
        message,
      ) ||
      /^Tài khoản tài xế của bạn đang bị tạm khóa quyền tạo chuyến đến [\d\s/:,]+ do vi phạm quy chế hoạt động\.$/.test(
        message,
      ) ||
      /^Thời gian khởi hành phải sau thời điểm hiện tại ít nhất \d+ phút\.( Vui lòng chọn lại giờ khởi hành\.)?$/.test(
        message,
      ) ||
      /^Đơn giá phải nằm trong khoảng \d+ đến \d+ đồng\/km\.( Vui lòng chỉnh mẫu lịch\.)?$/.test(
        message,
      ) ||
      /^Trùng lịch: tài xế hoặc phương tiện bận từ [\d\s/:,]+ đến [\d\s/:,]+, cần khoảng đệm 30 phút giữa các chuyến\.$/.test(
        message,
      ) ||
      /^Số ghế chia sẻ tối đa cho xe này là \d+ ghế \(đã trừ 1 ghế tài xế\)$/.test(message) ||
      /^Giờ rời điểm dừng \d+ phải nằm từ giờ đến dự kiến đến tối đa \d+ phút sau đó\. Vui lòng kiểm tra lại lịch trình\.$/.test(
        message,
      )
    )
      return { message, baselineInvalid: false };
  }
  return {
    message: 'Không thể đăng chuyến. Vui lòng kiểm tra kết nối hoặc thử lại sau.',
    baselineInvalid: false,
  };
}

/** A pending lock also refuses new passengers, which is not an expired request or a full trip. */
export function isAccountLockPending(error: unknown): boolean {
  return errorMessages(error).includes(ACCOUNT_LOCK_PENDING_MESSAGE);
}

/** Internal GraphQL errors may still follow a commit; only recognized business rejections release a pending request. */
export function isPublicationWalletError(error: unknown): boolean {
  const source = error as { errors?: unknown; graphQLErrors?: unknown } | null;
  const errors = source?.errors ?? source?.graphQLErrors;
  return (
    Array.isArray(errors) &&
    errors.some((item) => item?.extensions?.code === 'DRIVER_FEE_BALANCE_EXHAUSTED')
  );
}

export function isDefinitiveTripRejection(error: unknown): boolean {
  const source = error as { errors?: unknown; graphQLErrors?: unknown } | null;
  if (!Array.isArray(source?.errors) && !Array.isArray(source?.graphQLErrors)) return false;
  return errorMessages(error).includes(publishTripError(error).message);
}
