import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { HomeServiceGrid } from '@/components/home/home-service-grid';

jest.mock('@/components/ui/uber-tile-icon', () => ({ UberTileIcon: () => null }));

describe('HomeServiceGrid', () => {
  it('routes every tile to the destination named by its label', async () => {
    const onNavigate = jest.fn();
    const onSearchVehicle = jest.fn();
    const { getByLabelText } = await render(
      <HomeServiceGrid onNavigate={onNavigate} onSearchVehicle={onSearchVehicle} />,
    );

    await fireEvent.press(getByLabelText('Ô tô'));
    await fireEvent.press(getByLabelText('Xe máy'));
    expect(onSearchVehicle.mock.calls).toEqual([['CAR'], ['MOTORBIKE']]);

    await fireEvent.press(getByLabelText('Định kỳ'));
    await fireEvent.press(getByLabelText('An toàn'));
    expect(onNavigate.mock.calls).toEqual([['/recurring-trips'], ['/emergency-contacts']]);
  });
});
