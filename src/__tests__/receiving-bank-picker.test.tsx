import { fireEvent, render } from '@testing-library/react-native';
import { ReceivingBankPicker } from '@/components/payment/receiving-bank-picker';

it('filters the backend bank list and returns the selected BIN without saving the account', async () => {
  const select = jest.fn();
  const ui = await render(
    <ReceivingBankPicker
      banks={[
        { bin: '970407', name: 'Techcombank' },
        { bin: '970436', name: 'Vietcombank' },
      ]}
      value="970407"
      onChange={select}
      disabled={false}
    />,
  );

  await fireEvent.press(ui.getByRole('button', { name: 'Đổi ngân hàng, Techcombank' }));
  expect(await ui.findByRole('radio', { name: 'Techcombank', checked: true })).toBeTruthy();
  await fireEvent.changeText(ui.getByLabelText('Tìm ngân hàng'), 'vietcom');
  expect(ui.queryByRole('radio', { name: 'Techcombank' })).toBeNull();
  expect(select).not.toHaveBeenCalled();
  await fireEvent.press(ui.getByRole('radio', { name: 'Vietcombank' }));
  expect(select).toHaveBeenCalledWith('970436');
  expect(ui.queryByLabelText('Tìm ngân hàng')).toBeNull();
});
