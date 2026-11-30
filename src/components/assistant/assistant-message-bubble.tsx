import { Text, View } from 'react-native';

const settingDetails =
  / (Nguồn: cấu hình RouteShare\. Cập nhật lần cuối lúc [^\n]+\(giờ Việt Nam\)\.|Nguồn: cấu hình mặc định của RouteShare, chưa có giá trị lưu riêng\.)$/;

export function AssistantMessageBubble({
  text,
  role,
}: {
  text: string;
  role: 'user' | 'assistant';
}) {
  const details = role === 'assistant' ? settingDetails.exec(text) : null;

  return (
    <View className={role === 'user' ? 'max-w-[90%] self-end' : 'max-w-[92%] self-start'}>
      <View
        className={
          role === 'user'
            ? 'rounded-2xl bg-primary-soft px-4 py-3'
            : 'rounded-2xl bg-surface-muted px-4 py-3'
        }
      >
        <Text className="text-base text-ink">{details ? text.slice(0, details.index) : text}</Text>
      </View>
      {details && <Text className="mt-1 px-2 text-xs text-muted">{details[1]}</Text>}
    </View>
  );
}
