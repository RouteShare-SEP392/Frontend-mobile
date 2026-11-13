import { fireEvent, render, screen } from '@testing-library/react-native';
import { DateOfBirthField } from '@/components/profile/date-of-birth-field';

jest.mock('@react-native-community/datetimepicker', () => {
  throw new Error('RNCDatePicker is missing from the native binary');
});

it('lets a user enter a valid date when the native picker cannot load', async () => {
  const onChange = jest.fn();
  await render(<DateOfBirthField value="" onChange={onChange} />);
  await fireEvent.press(screen.getByLabelText('Chọn ngày sinh'));
  await fireEvent.changeText(screen.getByLabelText('Ngày sinh'), '31/02/2000');
  await fireEvent.press(screen.getByText('Xong'));
  expect(screen.getByText('Ngày sinh không hợp lệ.')).toBeTruthy();
  expect(onChange).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText('Ngày sinh'), '29/02/2000');
  await fireEvent.press(screen.getByText('Xong'));
  expect(onChange).toHaveBeenCalledWith('2000-02-29');
});
