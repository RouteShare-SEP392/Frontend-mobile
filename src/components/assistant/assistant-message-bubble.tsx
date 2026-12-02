import { Text, View } from 'react-native';

const settingDetails =
  / (Nguồn: cấu hình RouteShare\. Cập nhật lần cuối lúc [^\n]+\(giờ Việt Nam\)\.|Nguồn: cấu hình mặc định của RouteShare, chưa có giá trị lưu riêng\.)$/;

function AssistantText({ text }: { text: string }) {
  const paragraphs = text.split(/\n[ \t]*\n/).filter(Boolean);
  return (
    <View className="gap-3">
      {paragraphs.map((paragraph, index) => (
        <Text key={index} className="text-base leading-6 text-ink">
          {paragraph
            .replace(/^#{1,6}[ \t]+(.+)$/gm, '**$1**')
            .replace(/^[ \t]*[-*][ \t]+/gm, '• ')
            .split(/(\*\*[^*\n]+\*\*)/g)
            .map((part, partIndex) =>
              part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
                <Text key={partIndex} className="font-semibold">
                  {part.slice(2, -2)}
                </Text>
              ) : (
                part
              ),
            )}
        </Text>
      ))}
    </View>
  );
}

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
        {role === 'assistant' ? (
          <AssistantText text={details ? text.slice(0, details.index) : text} />
        ) : (
          <Text className="text-base text-ink">{text}</Text>
        )}
      </View>
      {details && <Text className="mt-1 px-2 text-xs text-muted">{details[1]}</Text>}
    </View>
  );
}
