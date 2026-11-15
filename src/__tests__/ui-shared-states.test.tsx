import React from 'react';
import { Text } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { Segmented } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';

jest.mock('@/components/ui/uber-tile-icon', () => ({ UberTileIcon: () => null }));

it('ErrorState shows the translated message and retries', async () => {
  const onRetry = jest.fn();
  const ui = await render(
    <ErrorState
      message="Không tải được lịch."
      onRetry={onRetry}
      retryAccessibilityLabel="Tải lại lịch"
    />,
  );
  expect(ui.getByText('Không tải được lịch.')).toBeTruthy();
  await fireEvent.press(ui.getByLabelText('Tải lại lịch'));
  expect(onRetry).toHaveBeenCalledTimes(1);
});

it('LoadingState renders its message', async () => {
  const ui = await render(<LoadingState message="Đang tải..." />);
  expect(ui.getByText('Đang tải...')).toBeTruthy();
});

it('Segmented returns the option value, not the Vietnamese label', async () => {
  const onChange = jest.fn();
  const ui = await render(
    <Segmented
      options={[
        { value: 'ALL', label: 'Tất cả' },
        { value: 'MOTORBIKE', label: 'Xe máy' },
      ]}
      value="ALL"
      onChange={onChange}
      accessibilityLabel="Loại xe"
    />,
  );
  await fireEvent.press(ui.getByLabelText('Loại xe: Xe máy'));
  expect(onChange).toHaveBeenCalledWith('MOTORBIKE');
});

it('Screen renders header, body and footer', async () => {
  const ui = await render(
    <Screen header={<Text>Tiêu đề</Text>} footer={<Text>Nút chính</Text>} scroll>
      <Text>Nội dung</Text>
    </Screen>,
  );
  for (const text of ['Tiêu đề', 'Nội dung', 'Nút chính']) expect(ui.getByText(text)).toBeTruthy();
});
