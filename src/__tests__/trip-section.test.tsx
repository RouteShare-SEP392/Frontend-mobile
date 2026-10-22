import React from 'react';
import { Text } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { TripSection } from '@/components/trip-detail/trip-section';
it('waits for initial counts, permits collapse, and stays collapsed after data refresh', async () => {
  const screen = await render(
    <TripSection title="Yêu cầu" summary="Đang tải" ready={false}>
      <Text>Chi tiết</Text>
    </TripSection>,
  );
  await screen.rerender(
    <TripSection title="Yêu cầu" summary="1 yêu cầu" ready defaultExpanded>
      <Text>Chi tiết</Text>
    </TripSection>,
  );
  expect(screen.getByText('Chi tiết')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Yêu cầu'));
  await screen.rerender(
    <TripSection title="Yêu cầu" summary="2 yêu cầu" ready defaultExpanded>
      <Text>Chi tiết</Text>
    </TripSection>,
  );
  expect(screen.queryByText('Chi tiết')).toBeNull();
  expect(screen.getByText('2 yêu cầu')).toBeTruthy();
});

it('does not reopen when new requests arrive after the group became empty', async () => {
  const screen = await render(
    <TripSection title="Yêu cầu" summary="1 yêu cầu" defaultExpanded>
      <Text>Chi tiết</Text>
    </TripSection>,
  );
  await screen.rerender(
    <TripSection title="Yêu cầu" summary="Không có yêu cầu chờ" collapsible={false}>
      <Text>Chi tiết</Text>
    </TripSection>,
  );
  expect(screen.queryByText('Chi tiết')).toBeNull();
  await screen.rerender(
    <TripSection title="Yêu cầu" summary="1 yêu cầu mới" defaultExpanded>
      <Text>Chi tiết</Text>
    </TripSection>,
  );
  expect(screen.queryByText('Chi tiết')).toBeNull();
});
