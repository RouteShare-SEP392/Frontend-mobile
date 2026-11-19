import type { ReactNode } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/ui/screen-header';

const BG = { canvas: 'bg-canvas', surface: 'bg-surface' } as const;

export function RecurringPage({
  title,
  children,
  background = 'canvas',
}: {
  title: string;
  children: ReactNode;
  background?: keyof typeof BG;
}) {
  return (
    <SafeAreaView className={`flex-1 ${BG[background]}`}>
      <ScreenHeader title={title} />
      {children}
    </SafeAreaView>
  );
}
