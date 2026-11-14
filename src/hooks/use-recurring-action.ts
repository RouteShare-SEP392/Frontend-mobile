import { useLayoutEffect, useRef, useState } from 'react';
import { useApolloClient } from '@apollo/client/react';
import type { DocumentNode } from 'graphql';
import { randomUUID } from 'expo-crypto';
import { useAuth } from '@/context/auth.context';
import type { RecurringCancellationResult } from '@/types/recurring-enrollment';
import { isDefinitiveTripRejection, publishTripError } from '@/lib/publish-trip-errors';

const businessMessages = new Set([
  'Mẫu lịch đã thay đổi. Vui lòng xem lại.',
  'Mẫu lịch định kỳ đã ngừng.',
  'Đăng ký đã thay đổi. Vui lòng tải lại.',
  'Đăng ký đã đổi. Hãy tải lại.',
  'Đăng ký đã đổi. Hãy tải lại trước khi xác nhận.',
  'Lịch đã đổi. Hãy xem lại trước khi bật tự động.',
  'Cần xác nhận đăng đợt đầu trước khi bật tự động.',
  'Đăng ký đã dừng.',
  'Chỉ được hủy đặt chỗ hợp lệ trong danh sách đã xem trước.',
  'Bạn không sở hữu lịch định kỳ này.',
  'Bạn không có quyền truy cập đăng ký này.',
  'Số khách định kỳ vượt ghế trên chặng trùng nhau.',
  'Số ghế mới thấp hơn nhu cầu khách định kỳ đã duyệt trên chặng trùng nhau.',
  'Chặng hoặc xe đã thay đổi; khách cần xác nhận lại.',
  'Ngày đăng ký không thuộc lịch tài xế.',
  'Phạm vi đăng ký định kỳ không hợp lệ.',
  'Suất ưu tiên đã hết hạn hoặc đăng ký đã dừng.',
  'Chuyến chưa có suất định kỳ để xác nhận.',
  'Chuyến đã có đặt chỗ; hãy dùng chức năng hủy đặt chỗ.',
]);
function knownBusinessError(error: unknown): string | null {
  if (isDefinitiveTripRejection(error)) return publishTripError(error).message;
  const candidate = error as {
    errors?: { message?: string }[];
    graphQLErrors?: { message?: string }[];
  };
  return (
    (candidate?.errors ?? candidate?.graphQLErrors ?? [])
      .map((e) => e.message)
      .find((m): m is string => typeof m === 'string' && businessMessages.has(m)) ?? null
  );
}
interface Pending {
  document: DocumentNode;
  field: string;
  input: object;
}
export function useRecurringAction(subject: string) {
  const { user } = useAuth(),
    client = useApolloClient(),
    scope = `${user?.id ?? ''}:${subject}`;
  const active = useRef(scope),
    pending = useRef<Pending | null>(null),
    busy = useRef(false);
  const [state, setState] = useState({
    scope,
    busy: false,
    uncertain: false,
    error: null as string | null,
  });
  useLayoutEffect(() => {
    active.current = scope;
    pending.current = null;
    busy.current = false;
    return () => {
      active.current = '';
      pending.current = null;
    };
  }, [scope]);
  const visible =
    state.scope === scope ? state : { scope, busy: false, uncertain: false, error: null };
  const update = (patch: Partial<typeof state>) => {
    if (active.current === scope) setState((previous) => ({ ...previous, ...patch, scope }));
  };
  const send = async <T>(request: Pending): Promise<T | null> => {
    if (busy.current || !user?.id || active.current !== scope) return null;
    busy.current = true;
    update({ busy: true, error: null });
    try {
      const response = await client.mutate<Record<string, T>>({
        mutation: request.document,
        variables: { input: request.input },
        fetchPolicy: 'no-cache',
      });
      if (!response.data?.[request.field]) throw new Error();
      if (active.current !== scope) return null;
      const result = response.data[request.field];
      if (
        request.field === 'cancelRecurringBookings' &&
        (result as RecurringCancellationResult).outcomes.some(
          (outcome) => outcome.state === 'UNAVAILABLE',
        )
      ) {
        update({
          uncertain: true,
          error: 'Một số đặt chỗ chưa xác định được kết quả. Thử lại cùng yêu cầu.',
        });
        return result;
      }
      pending.current = null;
      update({ uncertain: false });
      return result;
    } catch (error) {
      if (active.current !== scope) return null;
      const message = knownBusinessError(error);
      if (message) {
        pending.current = null;
        update({ error: message, uncertain: false });
      } else
        update({
          uncertain: true,
          error: 'Chưa xác định được kết quả. Thử lại giữ nguyên yêu cầu để tránh tạo trùng.',
        });
      return null;
    } finally {
      if (active.current === scope) {
        busy.current = false;
        update({ busy: false });
      }
    }
  };
  const run = async <T>(
    document: DocumentNode,
    field: string,
    input: object,
  ): Promise<T | null> => {
    if (!user?.id || active.current !== scope || pending.current || busy.current) return null;
    const request = { document, field, input: { ...input, clientRequestId: randomUUID() } };
    pending.current = request;
    return send<T>(request);
  };
  return {
    ...visible,
    run,
    retry: <T>() => (pending.current ? send<T>(pending.current) : Promise.resolve(null)),
  };
}
