import React from 'react';
import { Text, View } from 'react-native';

interface Props {
  summary: string;
  detail?: string;
  summaryClassName?: string;
}

/** Displays a system status summary with an optional visually separated user-entered reason. */
export function EndedReasonNote({
  summary,
  detail,
  summaryClassName = 'text-sm font-semibold text-ink',
}: Props) {
  return (
    <View>
      <Text className={summaryClassName}>{summary}</Text>
      {!!detail && <Text className="mt-0.5 text-sm text-muted">Lý do: {detail}</Text>}
    </View>
  );
}
