export function tripRouteError(error: unknown): { message: string; baselineInvalid: boolean } {
  const source = error as { errors?: unknown; graphQLErrors?: unknown; message?: unknown } | null;
  const candidates = source?.errors ?? source?.graphQLErrors ?? [{ message: source?.message }];
  const messages = Array.isArray(candidates)
    ? candidates
        .map((item) => (item as { message?: unknown })?.message)
        .filter((m): m is string => typeof m === 'string')
    : [];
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
    message: 'Không thể cập nhật tuyến qua điểm nghỉ. Vui lòng kiểm tra vị trí hoặc thử lại.',
    baselineInvalid: false,
  };
}
