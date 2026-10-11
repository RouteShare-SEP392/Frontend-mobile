import React, { useEffect, useLayoutEffect, useRef } from 'react';
import type { MapPanelHandleProps } from './map-panel-handle';
import { MAP_SHEET_RATIOS } from '@/lib/map-viewport';
import { colors } from '@/theme/colors';

export function MapPanelHandle(props: MapPanelHandleProps) {
  const { index, onSnap } = props;
  const element = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  useLayoutEffect(() => {
    latest.current = props;
  }, [props]);
  useEffect(() => {
    const handle = element.current;
    if (!handle) return;
    let drag: { pointer: number; y: number; start: number; index: number } | null = null;
    const positionAt = (y: number) => {
      const height = latest.current.height;
      return Math.min(
        height * 0.9,
        Math.max(height * 0.14, (drag?.start ?? 0) - y + (drag?.y ?? y)),
      );
    };
    // GestureHandler intercepts pointer events above the React root even when
    // its handle gesture is disabled. Capture only this handle's active pointer
    // before that listener; leave all map/content gestures alone.
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || !(event.target instanceof Node) || !handle.contains(event.target))
        return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const { height, index } = latest.current;
      drag = {
        pointer: event.pointerId,
        y: event.clientY,
        start: height * MAP_SHEET_RATIOS[index],
        index,
      };
      handle.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (drag?.pointer !== event.pointerId) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      latest.current.onPosition(positionAt(event.clientY));
    };
    const finish = (event: PointerEvent) => {
      if (drag?.pointer !== event.pointerId) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const position = positionAt(event.clientY),
        height = latest.current.height;
      const nearest = MAP_SHEET_RATIOS.reduce(
        (best, ratio, candidate) =>
          Math.abs(height * ratio - position) < Math.abs(height * MAP_SHEET_RATIOS[best] - position)
            ? candidate
            : best,
        0,
      );
      const previous = drag.index;
      drag = null;
      handle.releasePointerCapture(event.pointerId);
      latest.current.onSnap(event.type === 'pointercancel' ? previous : nearest);
    };
    const suppressClick = (event: MouseEvent) => {
      if (!(event.target instanceof Node) || !handle.contains(event.target)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    window.addEventListener('pointerdown', down, true);
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', finish, true);
    window.addEventListener('pointercancel', finish, true);
    window.addEventListener('click', suppressClick, true);
    return () => {
      if (drag && handle.hasPointerCapture?.(drag.pointer))
        handle.releasePointerCapture(drag.pointer);
      window.removeEventListener('pointerdown', down, true);
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', finish, true);
      window.removeEventListener('pointercancel', finish, true);
      window.removeEventListener('click', suppressClick, true);
    };
  }, []);
  return (
    <div
      ref={element}
      role="slider"
      tabIndex={0}
      aria-label="Kéo bảng thông tin bản đồ"
      aria-valuemin={14}
      aria-valuemax={90}
      aria-valuenow={Math.round(MAP_SHEET_RATIOS[index] * 100)}
      aria-valuetext={`Thông tin ${Math.round(MAP_SHEET_RATIOS[index] * 100)}%`}
      style={{
        height: 28,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        touchAction: 'none',
        cursor: 'grab',
        userSelect: 'none',
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          event.preventDefault();
          onSnap(Math.max(0, Math.min(2, index + (event.key === 'ArrowUp' ? 1 : -1))));
        }
      }}
    >
      <div style={{ width: 40, height: 4, borderRadius: 2, background: colors.borderStrong }} />
    </div>
  );
}
