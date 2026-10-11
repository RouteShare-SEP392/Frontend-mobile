export const MAP_SHEET_RATIOS = [0.14, 0.5, 0.9] as const;
export interface MapPadding {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}
export function getSheetFitPadding(height: number, panelHeight: number, top: number): MapPadding {
  const safeTop = Math.min(Math.max(0, top), Math.max(0, height - 32));
  return {
    top: safeTop,
    right: 24,
    left: 24,
    bottom: Math.min(Math.max(0, height - safeTop - 32), Math.max(0, panelHeight)),
  };
}
export function getVisibleMapAnchor(width: number, height: number, padding: MapPadding) {
  const top = Math.min(height, Math.max(0, padding.top ?? 0));
  const bottomEdge = Math.max(top, height - Math.max(0, padding.bottom ?? 0));
  return { x: width / 2, y: Math.min(height, (top + bottomEdge) / 2) };
}
