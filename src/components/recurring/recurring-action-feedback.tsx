import { Pressable, Text, View } from 'react-native';
interface Props {
  error: string | null;
  uncertain: boolean;
  busy: boolean;
  onRetry: () => Promise<unknown>;
}
export function RecurringActionFeedback({ error, uncertain, busy, onRetry }: Props) {
  if (!error && !busy) return null;
  return (
    <View className="gap-2 py-3">
      {busy && <Text>Đang xử lý…</Text>}
      {error && (
        <Text accessibilityRole="alert" className="text-red-700">
          {error}
        </Text>
      )}
      {uncertain && (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          className="min-h-11 p-3 border rounded-xl"
          onPress={() => void onRetry()}
        >
          <Text>Thử lại yêu cầu đang chờ</Text>
        </Pressable>
      )}
    </View>
  );
}
