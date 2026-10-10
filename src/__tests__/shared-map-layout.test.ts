import { getVisibleMapAnchor, getSheetFitPadding, MAP_SHEET_RATIOS } from '../lib/map-viewport';

it('uses the agreed panel stops and keeps the pin inside the visible map band', () => {
  expect(MAP_SHEET_RATIOS).toEqual([0.14, 0.5, 0.9]);
  const padding = getSheetFitPadding(1000, 500, 80);
  expect(getVisibleMapAnchor(400, 1000, padding)).toEqual({ x: 200, y: 290 });
});
it('clamps the pin even when a panel covers nearly the entire viewport', () => {
  const padding = getSheetFitPadding(300, 290, 80);
  expect((padding.top ?? 0) + (padding.bottom ?? 0)).toBeLessThan(300);
  const anchor = getVisibleMapAnchor(400, 300, { top: 80, bottom: 290 });
  expect(anchor.y).toBeGreaterThanOrEqual(0);
  expect(anchor.y).toBeLessThanOrEqual(300);
});
