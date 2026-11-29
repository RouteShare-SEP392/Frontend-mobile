import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import BottomSheet from '@gorhom/bottom-sheet';
import { useSharedValue } from 'react-native-reanimated';
import {
  getSheetFitPadding,
  getVisibleMapAnchor,
  MAP_SHEET_RATIOS,
  type MapPadding,
} from '@/lib/map-viewport';
import { MapPanelHandle, type MapPanelHandleProps } from './map-panel-handle';
import { colors } from '@/theme/colors';
import { NativeMapPanel } from './native-map-panel';

export interface MapSheetFrame {
  height: number;
  width: number;
  padding: MapPadding;
  anchor: { x: number; y: number };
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
  fitToInitialIndex?: boolean;
  ratios?: readonly number[];
  nativePanel?: boolean;
  onIndexChange?: (index: number) => void;
  onContainerHeightChange?: (height: number) => void;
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
  fitToInitialIndex = false,
  ratios = MAP_SHEET_RATIOS,
  nativePanel = false,
  onIndexChange,
  onContainerHeightChange,
}: Props) {
  const window = useWindowDimensions();
  const [size, setSize] = useState({ width: window.width, height: window.height });
  const containerLayout = useSharedValue({
    height: window.height,
    offset: { top: 0, bottom: 0, left: 0, right: 0 },
  });
  const [hasLayout, setHasLayout] = useState(false);
  const [sheetIndex, setSheetIndex] = useState(initialIndex);
  const [position, setPosition] = useState<number | null>(null);
  const ownSheet = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ratios.map((ratio) => `${Math.round(ratio * 100)}%`), [ratios]);
  const onSnap = useCallback(
    (index: number) => (sheetRef ?? ownSheet).current?.snapToIndex(index),
    [sheetRef],
  );
  const onPosition = useCallback(
    (height: number) => (sheetRef ?? ownSheet).current?.snapToPosition(height, { duration: 0 }),
    [sheetRef],
  );
  const handleProps = useMemo(
    () => ({ index: sheetIndex, height: size.height, onSnap, onPosition, ratios }),
    [sheetIndex, size.height, onSnap, onPosition, ratios],
  );
  const fitIndex = fitToInitialIndex ? initialIndex : sheetIndex;
  const fitPosition = fitToInitialIndex ? null : position;
  const frame = useMemo(() => {
    const panelHeight =
      fitPosition == null ? size.height * ratios[fitIndex] : size.height - fitPosition;
    const padding = getSheetFitPadding(
      size.height,
      panelHeight,
      fitIndex === 2 ? Math.min(topInset, 24) : topInset,
    );
    return { ...size, padding, anchor: getVisibleMapAnchor(size.width, size.height, padding) };
  }, [size, fitPosition, fitIndex, topInset, ratios]);
  return (
    <View
      cssInterop={false}
      collapsable={false}
      testID="map-sheet-layout"
      style={styles.root}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        if (width <= 0 || height <= 0) return;
        onContainerHeightChange?.(height);
        // Native modals can briefly report an empty layout during opening/closing.
        // Mount the sheet only after its real container is measured, not the full window.
        containerLayout.value = { ...containerLayout.value, height };
        setHasLayout(true);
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
      {hasLayout && nativePanel && (
        <NativeMapPanel
          ref={sheetRef ?? ownSheet}
          height={size.height}
          top={position ?? size.height * (1 - ratios[sheetIndex])}
          ratios={ratios}
          index={sheetIndex}
          onChange={(index, nextPosition) => {
            setSheetIndex(index);
            setPosition(nextPosition);
            onIndexChange?.(index);
          }}
        >
          {children}
        </NativeMapPanel>
      )}
      {hasLayout && !nativePanel && (
        <HandleContext.Provider value={handleProps}>
          <BottomSheet
            ref={sheetRef ?? ownSheet}
            index={initialIndex}
            containerLayoutState={containerLayout}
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
              if (index >= 0 && index < ratios.length) {
                setSheetIndex(index);
                setPosition(Number.isFinite(nextPosition) ? nextPosition : null);
                onIndexChange?.(index);
              }
            }}
          >
            {children}
          </BottomSheet>
        </HandleContext.Provider>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  handleContainer: { height: 28, alignItems: 'center', justifyContent: 'center' },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.borderStrong },
  background: { backgroundColor: colors.white, borderRadius: 24 },
});
