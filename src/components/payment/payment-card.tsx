import { Text, View } from 'react-native';
import { Card, Badge, type BadgeTone } from '@/components/ui/primitives';

export function PaymentCard({
  label,
  amount,
  status,
  tone = 'brand',
  detail,
}: {
  label: string;
  amount?: string;
  status?: string;
  tone?: BadgeTone;
  detail?: string;
}) {
  return (
    <Card className="gap-2 border-primary-border bg-primary-soft">
      <Text className="font-semibold text-primary-strong">{label}</Text>
      {amount ? <Text className="text-3xl font-bold text-ink">{amount}</Text> : null}
      {status ? <Badge label={status} tone={tone} /> : null}
      {detail ? <Text className="text-muted">{detail}</Text> : null}
    </Card>
  );
}

export function PaymentField({ label, value }: { label: string; value: string }) {
  return (
    <View className="gap-1 border-b border-border py-2">
      <Text className="text-sm text-muted">{label}</Text>
      <Text selectable className="font-semibold text-ink">
        {value}
      </Text>
    </View>
  );
}
