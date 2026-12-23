import { useEffect, useState } from 'react';
import { View, Text, Modal, Pressable, Platform } from 'react-native';
import { useApolloClient } from '@apollo/client/react';
import { useRouter } from 'expo-router';
import { requests } from '@/lib/pending-booking-requests';
import { RECOVER_BOOKING } from '@/graphql/queries/booking-recovery';

type Notice = { request?: string; booking?: string; message: string };
export function BookingRecovery({ owner }: { owner: string }) {
  const client = useApolloClient();
  const router = useRouter();
  const [attempt, recheck] = useState(0);
  const [notice, setNotice] = useState<Notice>();
  const [warning, setWarning] = useState(false);
  const [later, setLater] = useState<string[]>([]);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let live = true;
    async function check() {
      const ids = await requests.list(owner);
      const request = ids.find((id) => !later.includes(id));
      if (!request || !live) return;
      try {
        const booking = await requests.lookup(
          request,
          async (clientRequestId) => {
            const { data } = await client.query<{ myBookingIdByRequest: string | null }>({
              query: RECOVER_BOOKING,
              variables: { clientRequestId },
              fetchPolicy: 'no-cache',
              context: { queryDeduplication: false },
            });
            if (!data) throw Error();
            return data.myBookingIdByRequest;
          },
          () => live,
        );
        if (booking !== undefined)
          setNotice({
            request,
            booking: booking ?? undefined,
            message: booking
              ? 'Đã tìm thấy đặt chỗ của bạn.'
              : 'Chưa tìm thấy đặt chỗ. Yêu cầu có thể đang được xử lý.',
          });
      } catch {
        if (live) setNotice({ request, message: 'Chưa thể kiểm tra đặt chỗ. Vui lòng thử lại.' });
      }
    }
    void check().catch(() => {
      if (live) setNotice({ message: 'Không đọc được yêu cầu đang chờ.' });
    });
    return () => {
      live = false;
    };
  }, [owner, attempt, client, later]);
  if (!notice) return null;
  const { request, booking } = notice;
  const defer = () => {
    setWarning(false);
    setNotice(undefined);
    if (request) setLater((prev) => [...prev, request]);
  };
  const resolve = () => {
    if (!request) return;
    if (booking) router.push({ pathname: '/booking/[id]', params: { id: booking } });
    void requests.remove(owner, request).catch(() => undefined);
    defer();
  };
  return (
    <Modal transparent visible onRequestClose={defer}>
      <View className="flex-1 justify-center bg-ink/40 p-6">
        <View className="rounded-2xl bg-surface p-5">
          <Text className="text-lg font-bold text-ink">Kiểm tra đặt chỗ</Text>
          <Text className="my-3 text-ink">
            {warning
              ? 'Bỏ nhắc sẽ ngừng kiểm tra yêu cầu này. Đặt chỗ đã tạo vẫn còn hiệu lực.'
              : notice.message}
          </Text>
          <Pressable
            className="min-h-12 justify-center"
            onPress={
              booking || warning
                ? resolve
                : () => {
                    setNotice(undefined);
                    recheck((n) => n + 1);
                  }
            }
          >
            <Text className="font-bold text-primary">
              {booking ? 'Xem đặt chỗ' : warning ? 'Xác nhận bỏ nhắc' : 'Kiểm tra lại'}
            </Text>
          </Pressable>
          <Pressable
            className="min-h-12 justify-center"
            onPress={warning ? () => setWarning(false) : defer}
          >
            <Text className="text-ink">{warning ? 'Quay lại' : 'Để sau'}</Text>
          </Pressable>
          {!warning && !booking && request && (
            <Pressable className="min-h-12 justify-center" onPress={() => setWarning(true)}>
              <Text className="text-danger">Bỏ nhắc yêu cầu này</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}
