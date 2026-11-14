import React, { type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Background = 'canvas' | 'surface' | 'surface-muted';

const BG: Record<Background, string> = {
  canvas: 'bg-canvas',
  surface: 'bg-surface',
  'surface-muted': 'bg-surface-muted',
};

interface Props {
  children: ReactNode;
  /** Usually `<ScreenHeader … />`; rendered under the top safe area, outside the scroll. */
  header?: ReactNode;
  /** Sticky bottom action(s), e.g. a full-width `<Button>`; gets the bottom safe-area inset. */
  footer?: ReactNode;
  /** `true` wraps children in a ScrollView. Leave `false` for screens that own a FlatList/map. */
  scroll?: boolean;
  /** Layout classes for the scroll content or plain body (padding, gap). */
  contentClassName?: string;
  background?: Background;
  /** Lift the footer/input above the keyboard (forms, chat). */
  keyboardAvoiding?: boolean;
  /** Pad the body for the home indicator when there is no footer. Off when the last child
   *  already handles it (e.g. the chat composer). */
  bottomInset?: boolean;
}

/**
 * Standard stack-screen frame: safe areas, header, body (scrolling or not) and a sticky footer.
 * Screens compose this instead of hand-wiring SafeAreaView + ScrollView + bottom padding.
 */
export function Screen({
  children,
  header,
  footer,
  scroll = false,
  contentClassName = '',
  background = 'canvas',
  keyboardAvoiding = false,
  bottomInset = true,
}: Props) {
  // Without a footer the screen edge itself must clear the home indicator.
  const edges: ('top' | 'bottom')[] = !footer && bottomInset ? ['top', 'bottom'] : ['top'];

  const body = scroll ? (
    <ScrollView
      className="flex-1"
      contentContainerClassName={contentClassName}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View className={`flex-1 ${contentClassName}`}>{children}</View>
  );

  const main = (
    <>
      {body}
      {footer ? (
        <SafeAreaView edges={['bottom']} className="bg-surface border-t border-neutral-100">
          <View className="px-4 py-3">{footer}</View>
        </SafeAreaView>
      ) : null}
    </>
  );

  return (
    <SafeAreaView className={`flex-1 ${BG[background]}`} edges={edges}>
      {header}
      {keyboardAvoiding ? (
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {main}
        </KeyboardAvoidingView>
      ) : (
        main
      )}
    </SafeAreaView>
  );
}
