import type { ReactNode } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/ui/screen-header';

export function RecurringPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <ScreenHeader title={title} />
      {children}
    </SafeAreaView>
  );
}
