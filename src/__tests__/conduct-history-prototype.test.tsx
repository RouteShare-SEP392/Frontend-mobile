import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ConductHistoryScreen } from '@/prototype/screens/account/conduct-history';

jest.mock('expo-router', () => ({ useRouter: () => ({}) }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

it('expands only the selected decision and separates incident time from deduction time', async () => {
  await render(<ConductHistoryScreen />);
  expect(screen.queryByText('Lý do trừ điểm')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: /^Không có mặt tại điểm đón/ }));
  expect(screen.getByText('Lý do trừ điểm')).toBeTruthy();
  expect(screen.getByText('07:40, 24 Th11 2026')).toBeTruthy();
  expect(screen.getByText('09:15, 24 Th11 2026')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: /^Ứng xử không phù hợp/ }));
  expect(screen.queryByText('07:40, 24 Th11 2026')).toBeNull();
  expect(screen.getByText('Không ghi nhận')).toBeTruthy();
});

it('switches to driver decisions without keeping any passenger detail visible', async () => {
  await render(<ConductHistoryScreen />);
  await fireEvent.press(screen.getByRole('button', { name: /^Không có mặt tại điểm đón/ }));
  await fireEvent.press(screen.getByRole('tab', { name: 'Tài xế' }));
  expect(screen.queryByText('Không có mặt tại điểm đón')).toBeNull();
  expect(screen.queryByText('Lý do trừ điểm')).toBeNull();
  expect(screen.getByText('−5 điểm')).toBeTruthy();
});
