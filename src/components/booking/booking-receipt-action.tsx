import { gql } from '@apollo/client';
import { useApolloClient, useMutation } from '@apollo/client/react';
import { useIsFocused } from 'expo-router';
import { Download, Eye, FileText } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Linking, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ListRow } from '@/components/ui/primitives';
import { colors } from '@/theme/colors';

const REQUEST = gql`
  mutation RequestBookingReceipt($bookingId: ID!) {
    requestBookingReceipt(bookingId: $bookingId) {
      id
      state
    }
  }
`;
const STATUS = gql`
  query MyBookingReceipt($id: ID!) {
    myBookingReceipt(id: $id) {
      id
      state
    }
  }
`;
const LINK = gql`
  query BookingReceiptLink($id: ID!, $attachment: Boolean!) {
    myBookingReceipt(id: $id, download: true, attachment: $attachment) {
      downloadUrl
    }
  }
`;
type Receipt = { id: string; state: 'PENDING' | 'READY' | 'FAILED' };

export function BookingReceiptAction({ bookingId }: { bookingId: string }) {
  const client = useApolloClient();
  const focused = useIsFocused();
  const [receipt, setReceipt] = useState<Receipt>();
  const [error, setError] = useState('');
  const [opening, setOpening] = useState<'view' | 'download'>();
  const [paused, setPaused] = useState(false);
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) =>
      setForeground(state === 'active'),
    );
    return () => subscription.remove();
  }, []);
  const [request, { loading }] = useMutation<{ requestBookingReceipt: Receipt }>(REQUEST, {
    fetchPolicy: 'no-cache',
  });
  const watching = receipt?.state === 'PENDING' && focused && foreground && !paused;
  const receiptId = receipt?.id;
  useEffect(() => {
    if (!watching || !receiptId) return;
    let stopped = false;
    let next: ReturnType<typeof setTimeout>;
    const deadline = setTimeout(() => setPaused(true), 45000);
    async function checkStatus() {
      try {
        const { data } = await client.query<{ myBookingReceipt: Receipt }>({
          query: STATUS,
          variables: { id: receiptId },
          fetchPolicy: 'no-cache',
        });
        if (stopped) return;
        const latest = data?.myBookingReceipt;
        if (latest && latest.state !== 'PENDING') {
          setReceipt(latest);
          return;
        }
      } catch {
        // Keep the existing request through temporary network failures.
      }
      if (!stopped) next = setTimeout(() => void checkStatus(), 3000);
    }
    void checkStatus();
    return () => {
      stopped = true;
      clearTimeout(next);
      clearTimeout(deadline);
    };
  }, [client, receiptId, watching]);

  async function start() {
    setError('');
    try {
      const { data } = await request({ variables: { bookingId } });
      if (!data?.requestBookingReceipt) throw new Error();
      setReceipt(data.requestBookingReceipt);
      setPaused(false);
    } catch {
      setError('Chưa thể tạo biên nhận. Vui lòng thử lại.');
    }
  }

  async function open(attachment: boolean) {
    if (!receipt || opening) return;
    setError('');
    setOpening(attachment ? 'download' : 'view');
    try {
      const { data } = await client.query<{ myBookingReceipt: { downloadUrl?: string } }>({
        query: LINK,
        variables: { id: receipt.id, attachment },
        fetchPolicy: 'no-cache',
      });
      const url = data?.myBookingReceipt.downloadUrl;
      if (!url || !url.startsWith('https://')) throw new Error();
      await Linking.openURL(url);
    } catch {
      setError('Chưa thể mở liên kết biên nhận. Vui lòng thử lại.');
    } finally {
      setOpening(undefined);
    }
  }

  if (!receipt) {
    return (
      <View>
        <ListRow
          title="Tải biên nhận PDF"
          subtitle={loading ? 'Đang gửi yêu cầu…' : undefined}
          glyph="download"
          disabled={loading}
          onPress={() => void start()}
        />
        {error ? (
          <Text accessibilityRole="alert" className="px-4 pb-3 text-sm text-danger">
            {error}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <View className="gap-3 rounded-2xl border border-border bg-surface p-4">
      <View className="flex-row items-center gap-3">
        <View className="h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft">
          <Icon icon={FileText} tone="primary" />
        </View>
        <View className="min-w-0 flex-1">
          <Text className="font-semibold text-ink">Biên nhận thanh toán chuyến đi</Text>
          <Text accessibilityLiveRegion="polite" className="text-sm text-muted">
            {receipt.state === 'READY'
              ? 'PDF đã sẵn sàng'
              : receipt.state === 'FAILED'
                ? 'Chưa tạo được file PDF'
                : paused
                  ? 'Biên nhận vẫn đang được chuẩn bị'
                  : 'Đang tạo biên nhận…'}
          </Text>
        </View>
        {watching && <ActivityIndicator color={colors.primary} />}
      </View>
      {receipt.state === 'READY' ? (
        <View className="flex-row flex-wrap gap-2">
          <Button
            variant="outline"
            leftIcon={Eye}
            disabled={opening === 'download'}
            loading={opening === 'view'}
            onPress={() => void open(false)}
          >
            Xem biên nhận
          </Button>
          <Button
            leftIcon={Download}
            disabled={opening === 'view'}
            loading={opening === 'download'}
            onPress={() => void open(true)}
          >
            Tải xuống
          </Button>
        </View>
      ) : receipt.state === 'FAILED' ? (
        <Button variant="outline" loading={loading} onPress={() => void start()}>
          Thử lại
        </Button>
      ) : paused ? (
        <Button variant="outline" onPress={() => setPaused(false)}>
          Kiểm tra lại
        </Button>
      ) : null}
      {error ? (
        <Text accessibilityRole="alert" className="text-sm text-danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
