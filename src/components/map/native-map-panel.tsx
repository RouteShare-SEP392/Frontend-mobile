import React, { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import type BottomSheet from '@gorhom/bottom-sheet';
import { MapPanelHandle, type MapPanelHandleProps } from './map-panel-handle';
import { colors } from '@/theme/colors';

interface Props {
  height: number;
  top: number;
  ratios: readonly number[];
  index: number;
  onChange: (index: number, position: number) => void;
  children: React.ReactNode;
}
/** Plain native views keep this panel independent of the map's animated mounting lifecycle. */
export const NativeMapPanel = forwardRef<BottomSheet, Props>(function NativeMapPanel(
  { height, top, ratios, index, onChange, children },
  ref,
) {
  const latest = useRef({ height, top, ratios, index, onChange });
  latest.current = { height, top, ratios, index, onChange };
  const dragStart = useRef(top);
  const snap = (next: number) => {
    const state = latest.current;
    const target = Math.max(0, Math.min(state.ratios.length - 1, next));
    state.onChange(target, state.height * (1 - state.ratios[target]));
  };
  const toPosition = (value: number | string) => {
    const state = latest.current;
    const panelHeight =
      typeof value === 'string' ? (Number.parseFloat(value) / 100) * state.height : value;
    state.onChange(state.index, Math.max(0, state.height - panelHeight));
  };
  useImperativeHandle(ref, () => ({
    snapToIndex: snap,
    snapToPosition: toPosition,
    expand: () => snap(ratios.length - 1),
    collapse: () => snap(0),
    close: () => snap(0),
    forceClose: () => snap(0),
  }));
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          Math.abs(g.dy) > 4 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderGrant: () => {
          dragStart.current = latest.current.top;
        },
        onPanResponderMove: (_, g) => {
          const state = latest.current;
          const high = state.height * (1 - Math.max(...state.ratios));
          const low = state.height * (1 - Math.min(...state.ratios));
          state.onChange(state.index, Math.max(high, Math.min(low, dragStart.current + g.dy)));
        },
        onPanResponderRelease: (_, g) => {
          const state = latest.current;
          const projected = dragStart.current + g.dy + g.vy * 80;
          const target = state.ratios.reduce(
            (best, ratio, i) =>
              Math.abs(state.height * (1 - ratio) - projected) <
              Math.abs(state.height * (1 - state.ratios[best]) - projected)
                ? i
                : best,
            0,
          );
          snap(target);
        },
        onPanResponderTerminate: () => snap(latest.current.index),
      }),
    [],
  );
  const handle: MapPanelHandleProps = {
    index,
    height,
    ratios,
    onSnap: snap,
    onPosition: toPosition,
  };
  return (
    <View cssInterop={false} testID="native-map-panel" style={[s.panel, { top }]}>
      <View cssInterop={false} {...pan.panHandlers}>
        <MapPanelHandle {...handle} />
      </View>
      {children}
    </View>
  );
});
const s = StyleSheet.create({
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
    elevation: 8,
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
});
