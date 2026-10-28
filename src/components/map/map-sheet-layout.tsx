import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import BottomSheet from '@gorhom/bottom-sheet';
import {
  getSheetFitPadding,
  getVisibleMapAnchor,
  MAP_SHEET_RATIOS,
  type MapPadding,
} from '@/lib/map-viewport';
import { MapPanelHandle, type MapPanelHandleProps } from './map-panel-handle';
import { colors } from '@/theme/colors';

export interface MapSheetFrame {
  height: number;
  width: number;
  padding: MapPadding;
  anchor: { x: number; y: number };
  sheetIndex: number;
}
interface Props {
  renderMap: (frame: MapSheetFrame) => React.ReactNode;
  renderMapOverlay?: (frame: MapSheetFrame) => React.ReactNode;
  overlay?: React.ReactNode;
  children: React.ReactNode;
  topInset?: number;
  sheetRef?: React.RefObject<BottomSheet | null>;
  animateOnMount?: boolean;
  initialIndex?: number;
}
const HandleContext = createContext<MapPanelHandleProps | null>(null);
function SharedHandle() {
  const props = useContext(HandleContext);
  return props ? <MapPanelHandle {...props} /> : null;
}
/** Shared map background and draggable panel for preview, picker and search results. */
export function MapSheetLayout({
  renderMap,
  renderMapOverlay,
  overlay,
  children,
  topInset = 80,
  sheetRef,
  animateOnMount = false,
  initialIndex = 1,
}: Props) {
  const window = useWindowDimensions();
  const [size, setSize] = useState({ width: window.width, height: window.height });
  const [sheetIndex, setSheetIndex] = useState(initialIndex);
  const [position, setPosition] = useState<number | null>(null);
  const ownSheet = useRef<BottomSheet>(null);
  const snapPoints = useMemo(
    () => MAP_SHEET_RATIOS.map((ratio) => `${Math.round(ratio * 100)}%`),
    [],
  );
  const onSnap = useCallback(
    (index: number) => (sheetRef ?? ownSheet).current?.snapToIndex(index),
    [sheetRef],
  );
  const onPosition = useCallback(
    (height: number) => (sheetRef ?? ownSheet).current?.snapToPosition(height, { duration: 0 }),
    [sheetRef],
  );
  const handleProps = useMemo(
    () => ({ index: sheetIndex, height: size.height, onSnap, onPosition }),
    [sheetIndex, size.height, onSnap, onPosition],
  );
  const frame = useMemo(() => {
    const panelHeight =
      position == null ? size.height * MAP_SHEET_RATIOS[sheetIndex] : size.height - position;
    const padding = getSheetFitPadding(
      size.height,
      panelHeight,
      sheetIndex === 2 ? Math.min(topInset, 24) : topInset,
    );
    return {
      ...size,
      padding,
      anchor: getVisibleMapAnchor(size.width, size.height, padding),
      sheetIndex,
    };
  }, [size, position, sheetIndex, topInset]);
  return (
    <View
      cssInterop={false}
      style={styles.root}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setSize((previous) =>
          previous.width === width && previous.height === height ? previous : { width, height },
        );
      }}
    >
      <View cssInterop={false} style={StyleSheet.absoluteFill}>
        {renderMap(frame)}
      </View>
      {renderMapOverlay?.(frame)}
      {sheetIndex !== 2 && overlay}
      <HandleContext.Provider value={handleProps}>
        <BottomSheet
          ref={sheetRef ?? ownSheet}
          index={initialIndex}
          snapPoints={snapPoints}
          animateOnMount={animateOnMount}
          accessibilityLabel="Bảng thông tin bản đồ"
          handleComponent={SharedHandle}
          enableHandlePanningGesture={Platform.OS !== 'web'}
          enableDynamicSizing={false}
          enablePanDownToClose={false}
          handleIndicatorStyle={styles.handle}
          backgroundStyle={styles.background}
          onChange={(index, nextPosition) => {
            if (index >= 0 && index < MAP_SHEET_RATIOS.length) {
              setSheetIndex(index);
              setPosition(Number.isFinite(nextPosition) ? nextPosition : null);
            }
          }}
        >
          {children}
        </BottomSheet>
      </HandleContext.Provider>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  handleContainer: { height: 28, alignItems: 'center', justifyContent: 'center' },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.borderStrong },
  background: { backgroundColor: colors.white, borderRadius: 24 },
});
