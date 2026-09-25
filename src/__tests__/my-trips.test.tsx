import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { MockedProvider } from '@apollo/client/testing/react';
import MyTripsScreen from '@app/(tabs)/my-trips';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

test('switches from upcoming to history', async () => {
  await render(
    <MockedProvider mocks={[]}>
      <MyTripsScreen />
    </MockedProvider>,
  );
  expect(screen.getByText('Quốc Huy')).toBeTruthy();
  await fireEvent.press(screen.getByText('Lịch sử'));
  expect(screen.getByText('Tài xế đã đủ chỗ')).toBeTruthy();
});
