import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { HomeServiceGrid } from '@/components/home/home-service-grid';

describe('HomeServiceGrid', () => {
  it('routes every tile to the destination named by its label', async () => {
    const onNavigate = jest.fn();
    const onSearchVehicle = jest.fn();
    const { getByLabelText } = await render(
      <HomeServiceGrid onNavigate={onNavigate} onSearchVehicle={onSearchVehicle} />,
    );

    await fireEvent.press(getByLabelText('Đi chung'));
    expect(onSearchVehicle.mock.calls).toEqual([['ALL']]);

    await fireEvent.press(getByLabelText('Đăng chuyến'));
    await fireEvent.press(getByLabelText('Chuyến định kỳ'));
    await fireEvent.press(getByLabelText('Ví'));
    expect(onNavigate.mock.calls).toEqual([
      ['/(tabs)/publish'],
      ['/recurring-trips'],
      ['/wallet-detail'],
    ]);
  });
});
