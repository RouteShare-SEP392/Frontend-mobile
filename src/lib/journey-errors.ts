import { CombinedGraphQLErrors } from '@apollo/client/errors';
export function journeyError(error: unknown): string {
  if (CombinedGraphQLErrors.is(error)) {
    const known = error.errors.find((e) =>
      ['BAD_REQUEST', 'CONFLICT', 'FORBIDDEN', 'NOT_FOUND', 'SERVICE_UNAVAILABLE'].includes(
        String(e.extensions?.code),
      ),
    );
    if (known?.message) return known.message;
  }
  return 'Chưa thực hiện được. Kiểm tra kết nối và trạng thái mới trước khi thử lại.';
}
