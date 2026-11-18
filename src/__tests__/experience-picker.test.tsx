import React, { useState } from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { ExperiencePicker } from '@/components/driver-kyc/experience-picker';

const shown = (view: Awaited<ReturnType<typeof render>>) =>
  view.getByLabelText('Số năm kinh nghiệm lái xe').props.accessibilityValue.text;

function Harness({ initial = '' }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  return <ExperiencePicker value={value} onChange={setValue} />;
}

it('picks experience without typing: quick picks and the − / + stepper', async () => {
  const view = await render(<Harness />);
  expect(shown(view)).toBe('Chưa chọn');

  await fireEvent.press(view.getByText('3 năm'));
  expect(shown(view)).toBe('3 năm');

  await fireEvent.press(view.getByLabelText('Tăng số năm kinh nghiệm'));
  expect(shown(view)).toBe('4 năm');
  await fireEvent.press(view.getByLabelText('Giảm số năm kinh nghiệm'));
  await fireEvent.press(view.getByLabelText('Giảm số năm kinh nghiệm'));
  expect(shown(view)).toBe('2 năm');
});

it('shows "under 1 year" for 0 and never goes below 0', async () => {
  const view = await render(<Harness initial="0" />);
  expect(shown(view)).toBe('Dưới 1 năm');
  const minus = view.getByLabelText('Giảm số năm kinh nghiệm');
  expect(minus.props.accessibilityState).toMatchObject({ disabled: true });
});

it('caps the stepper at 60 years', async () => {
  const view = await render(<Harness initial="60" />);
  const plus = view.getByLabelText('Tăng số năm kinh nghiệm');
  expect(plus.props.accessibilityState).toMatchObject({ disabled: true });
});
