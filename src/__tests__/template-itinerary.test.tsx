import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TemplateItinerary } from '@/components/recurring/template-itinerary';
import type { RecurringTemplate } from '@/graphql/recurring/recurring-trips';
const template = {
  originName: 'A',
  destinationName: 'B',
  localTime: '07:30',
  estimatedDurationMinutes: 46,
  restStopNames: ['Một', 'Hai', 'Ba', 'Bốn', 'Năm'],
} as RecurringTemplate;
it('uses only persisted timestamps and expands each card independently', async () => {
  const schedulePoints = [
    '00:30:00',
    '00:38:00',
    '00:49:00',
    '00:54:00',
    '00:59:00',
    '01:08:00',
    '01:15:34',
  ].map((time, sequenceOrder) => ({
    sequenceOrder,
    stopName: String(sequenceOrder),
    plannedArrivalTime: '2026-12-25T' + time + 'Z',
    plannedDepartureTime: '2026-12-25T' + time + 'Z',
  }));
  const ui = await render(
    <>
      <TemplateItinerary template={{ ...template, schedulePoints }} />
      <TemplateItinerary template={template} />
    </>,
  );
  expect(ui.getAllByText('07:30')).toHaveLength(2);
  expect(ui.getAllByText('08:15')).toHaveLength(1);
  expect(ui.queryByText('08:16')).toBeNull();
  await fireEvent.press(ui.getAllByText('Xem thêm 3 điểm dừng')[0]);
  for (const time of ['07:38', '07:49', '07:54', '07:59', '08:08'])
    expect(ui.getByText(time)).toBeTruthy();
  expect(ui.getByText('Xem thêm 3 điểm dừng')).toBeTruthy();
  expect(ui.queryByText(/Dừng 0 phút/)).toBeNull();
});

it('keeps the relative day when midnight is hidden', async () => {
  const schedulePoints = [15, 16, 16, 17, 18].map((h, sequenceOrder) => ({
    sequenceOrder,
    stopName: String(sequenceOrder),
    plannedArrivalTime: '2026-12-25T' + h + ':00:00Z',
    plannedDepartureTime: '2026-12-25T' + h + ':00:00Z',
  }));
  const ui = await render(<TemplateItinerary template={{ ...template, schedulePoints }} />);
  expect(ui.getByText('+1 ngày')).toBeTruthy();
  await fireEvent.press(ui.getByText('Xem thêm 1 điểm dừng'));
  expect(ui.getByText('+1 ngày')).toBeTruthy();
});
