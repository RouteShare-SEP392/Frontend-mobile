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
      {busy && <Text className="text-muted">Đang xử lý…</Text>}
      {error && (
        <Text accessibilityRole="alert" className="text-danger">
          {error}
        </Text>
      )}
      {uncertain && (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          className="min-h-11 p-3 border border-border rounded-xl bg-surface"
          onPress={() => void onRetry()}
        >
          <Text className="text-ink font-semibold">Thử lại yêu cầu đang chờ</Text>
        </Pressable>
      )}
    </View>
  );
}
