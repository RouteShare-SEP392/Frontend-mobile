/* eslint-disable @typescript-eslint/no-require-imports -- Test-local React DOM root typing without adding dependencies. */
import React, { act } from 'react';
import { MapPanelHandle } from '../components/map/map-panel-handle.web';
const { createRoot } = require('react-dom/client') as {
  createRoot(node: HTMLElement): { render(element: React.ReactNode): void; unmount(): void };
};
beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
it('captures mouse drags and snaps to peek instead of clicking content underneath', async () => {
  const node = document.createElement('div');
  document.body.appendChild(node);
  const root = createRoot(node);
  const onSnap = jest.fn(),
    onPosition = jest.fn();
  const consumePointer = (event: Event) => event.stopPropagation();
  for (const type of ['pointerdown', 'pointermove', 'pointerup'])
    document.addEventListener(type, consumePointer, true);
  await act(async () =>
    root.render(<MapPanelHandle index={1} height={1000} onSnap={onSnap} onPosition={onPosition} />),
  );
  const handle = node.querySelector('[aria-label="Kéo bảng thông tin bản đồ"]') as HTMLDivElement;
  handle.setPointerCapture = jest.fn();
  handle.releasePointerCapture = jest.fn();
  const indicator = handle.firstElementChild!;
  // GestureHandler's DOM listener can consume bubbling pointer events before React.
  for (const type of ['pointerdown', 'pointermove', 'pointerup'])
    indicator.addEventListener(type, (event) => event.stopPropagation());
  const event = (type: string, clientY: number) => {
    const e = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientY });
    Object.defineProperty(e, 'pointerId', { value: 1 });
    return e;
  };
  await act(async () => indicator.dispatchEvent(event('pointerdown', 500)));
  await act(async () => indicator.dispatchEvent(event('pointermove', 850)));
  await act(async () => indicator.dispatchEvent(event('pointerup', 850)));
  expect(handle.setPointerCapture).toHaveBeenCalledWith(1);
  expect(onPosition).toHaveBeenCalledWith(150);
  expect(onSnap).toHaveBeenCalledWith(0);
  await act(async () => root.unmount());
  node.remove();
  for (const type of ['pointerdown', 'pointermove', 'pointerup'])
    document.removeEventListener(type, consumePointer, true);
});
