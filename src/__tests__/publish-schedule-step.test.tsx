import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { StopDeparturePicker } from '../components/publish/stop-departure-picker';
beforeEach(() => jest.useFakeTimers({ advanceTimers: true }));
afterEach(() => jest.useRealTimers());
it('offers full date/time choices within bounds and an immediate departure preset', async () => {
  const onConfirm = jest.fn();
  const view = await render(
    <StopDeparturePicker
      visible
      arrivalIso="2026-10-12T16:59:31Z"
      maxStopWaitMinutes={1}
      onConfirm={onConfirm}
      onClose={jest.fn()}
    />,
  );
  await fireEvent.press(view.getByLabelText('Rời điểm dừng lúc 00:00 13/10/2026'));
  expect(onConfirm).toHaveBeenCalledWith('2026-10-12T17:00:00.000Z');
  await fireEvent.press(view.getByLabelText('Rời ngay khi đến'));
  expect(onConfirm).toHaveBeenLastCalledWith(undefined);
});
