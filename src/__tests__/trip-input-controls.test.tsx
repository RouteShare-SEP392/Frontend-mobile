import React, { useState } from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { TimePickerModal } from '@/components/home/time-picker-modal';
import { PublishCostFields } from '@/components/publish/publish-cost-fields';

it('picks an exact minute on the dial and discards a cancelled draft', async () => {
  const confirm = jest.fn();
  const close = jest.fn();
  const props = { value: '16:10', onConfirm: confirm, onClose: close };
  const screen = await render(<TimePickerModal visible {...props} />);
  await fireEvent.press(screen.getByLabelText('Phút'));
  const dial = screen.getByTestId('time-picker-dial');
  const { width: size } = dial.props.style;
  const angle = (18 / 60) * 2 * Math.PI;
  await fireEvent.press(dial, {
    nativeEvent: {
      locationX: (size * (140 + 111 * Math.sin(angle))) / 280,
      locationY: (size * (140 - 111 * Math.cos(angle))) / 280,
    },
  });
  await fireEvent.press(screen.getByRole('button', { name: 'Xác nhận' }));
  expect(confirm).toHaveBeenLastCalledWith('16:18');
  await fireEvent.press(screen.getByRole('button', { name: 'Hủy' }));
  expect(close).toHaveBeenCalledTimes(1);
  await screen.rerender(<TimePickerModal visible={false} {...props} />);
  await screen.rerender(<TimePickerModal visible {...props} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Xác nhận' }));
  expect(confirm).toHaveBeenLastCalledWith('16:10');
}, 20000);

it('steps a legacy non-multiple rate by 500 and blocks the next out-of-range step', async () => {
  function Harness() {
    const [costPerKm, setCostPerKm] = useState(4200);
    return (
      <PublishCostFields
        wizard={
          {
            costPerKm,
            setCostPerKm,
            settings: { minCostPerKm: 3000, maxCostPerKm: 5000 },
          } as React.ComponentProps<typeof PublishCostFields>['wizard']
        }
      />
    );
  }
  const screen = await render(<Harness />);
  expect(screen.getByDisplayValue('4.200')).toBeTruthy();
  const increase = () => screen.getByRole('button', { name: 'Tăng 500 đồng mỗi km' });
  await fireEvent.press(increase());
  expect(screen.getByDisplayValue('4.700')).toBeTruthy();
  expect(increase().props.accessibilityState.disabled).toBe(true);
});
