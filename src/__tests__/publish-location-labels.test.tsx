import React from 'react';
import { render } from '@testing-library/react-native';
import { SearchLocationFields } from '@/components/search/search-location-fields';

it('uses driver origin semantics without changing passenger pickup semantics', async () => {
  const props = {
    origin: { label: 'Trường Lưu', latitude: 10, longitude: 106 },
    destination: null,
    editingTarget: null,
    query: '',
    onChangeQuery: jest.fn(),
    onPressOrigin: jest.fn(),
    onPressDestination: jest.fn(),
    onSwap: jest.fn(),
  };
  const screen = await render(<SearchLocationFields {...props} />);
  expect(screen.getByLabelText('Điểm đón')).toBeTruthy();
  await screen.rerender(<SearchLocationFields {...props} purpose="driver" />);
  expect(screen.queryByLabelText('Điểm đón')).toBeNull();
  expect(screen.getByLabelText('Điểm xuất phát')).toBeTruthy();
  expect(screen.getByLabelText('Đổi điểm xuất phát và điểm đến')).toBeTruthy();
  expect(screen.getByText('Trường Lưu')).toBeTruthy();
});
