import { itineraryLabels } from '@/lib/booking-address-display';
import { PublishItineraryCard } from '@/components/publish/publish-itinerary-summary';
import React, { useState } from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { PublishScheduleWaypointRow } from '@/components/publish/publish-schedule-waypoint-row';

const arrivalIso = '2026-10-17T11:39:31Z';
beforeEach(() => jest.useFakeTimers({ advanceTimers: true }));
afterEach(() => jest.useRealTimers());
jest.mock('@gorhom/bottom-sheet', () => ({
  BottomSheetTextInput: jest.requireActual('react-native').TextInput,
}));
function setup(value?: string) {
  const onChange = jest.fn();
  function Row({ arrivalTime }: { arrivalTime: string }) {
    const [departure, setDeparture] = useState(value);
    return (
      <PublishScheduleWaypointRow
        id="one"
        label="Điểm dừng"
        index={0}
        arrivalIso={arrivalTime}
        departureIso={departure ?? arrivalTime}
        valueIso={departure}
        maxStopWaitMinutes={30}
        disabled={false}
        onDepartureChange={(id, iso) => {
          onChange(id, iso);
          setDeparture(iso);
        }}
      />
    );
  }
  return { onChange, Row };
}

it('reports invalid input and accepts a departure within the allowed window', async () => {
  const { Row, onChange } = setup('2026-10-17T12:00:00Z');
  const view = await render(<Row arrivalTime={arrivalIso} />);
  const input = view.getByLabelText('Giờ xuất phát từ điểm dừng 1');
  for (const invalid of ['2500', '19']) {
    await fireEvent.changeText(input, invalid);
    expect(view.getByRole('alert')).toHaveTextContent('Nhập giờ hợp lệ theo định dạng HH:mm.');
    expect(onChange).toHaveBeenLastCalledWith('one', '');
  }
  await fireEvent.changeText(input, '1839');
  expect(view.getByRole('alert')).toHaveTextContent(/18:40/);
  await fireEvent.changeText(input, '1910');
  expect(view.getByRole('alert')).toHaveTextContent(/19:09/);
  await fireEvent.changeText(input, '1909');
  expect(view.getByDisplayValue('19:09')).toBeTruthy();
  expect(onChange).toHaveBeenLastCalledWith('one', '2026-10-17T12:09:00.000Z');
  expect(view.queryByRole('alert')).toBeNull();
});

it('allows choosing the next date when the window crosses midnight', async () => {
  const { Row, onChange } = setup();
  const view = await render(<Row arrivalTime="2026-12-31T16:50:00Z" />);
  await fireEvent.press(view.getByText('Chọn giờ rời'));
  await fireEvent.changeText(view.getByLabelText('Giờ xuất phát từ điểm dừng 1'), '0010');
  expect(view.getByRole('alert')).toBeTruthy();
  await fireEvent.press(view.getByLabelText('Ngày xuất phát 01 Th1 2027'));
  expect(onChange).toHaveBeenLastCalledWith('one', '2026-12-31T17:10:00.000Z');
  expect(view.queryByRole('alert')).toBeNull();
  await fireEvent.press(view.getByLabelText('Rời ngay khi đến điểm dừng 1'));
  expect(onChange).toHaveBeenLastCalledWith('one', undefined);
  expect(view.queryByRole('alert')).toBeNull();
});

it('allows correcting the date after a route change shifts the entire window to another day', async () => {
  const { Row, onChange } = setup('2026-10-17T12:00:00Z');
  const view = await render(<Row arrivalTime={arrivalIso} />);
  await view.rerender(<Row arrivalTime="2026-10-18T11:39:00Z" />);
  expect(view.getByDisplayValue('19:00')).toBeTruthy();
  expect(view.getByRole('alert')).toBeTruthy();
  await fireEvent.press(view.getByLabelText('Ngày xuất phát 18 Th10 2026'));
  expect(onChange).toHaveBeenLastCalledWith('one', '2026-10-18T12:00:00.000Z');
  expect(view.queryByRole('alert')).toBeNull();
});

it('shows immediate stops once, wait departures and midnight changes', async () => {
  const stops = ['16:10', '16:30', '16:50', '17:20'].map((time, i) => {
    const arrivalIso = '2026-10-17T' + time + ':00Z';
    return { arrivalIso, departureIso: i === 2 ? '2026-10-17T17:05:00Z' : arrivalIso };
  });
  const view = await render(
    <PublishItineraryCard
      points={['A', 'B', 'C', 'D'].map((label) => ({ label: label + ', Hồ Chí Minh' }))}
      stops={stops}
      vehicle="Vios"
      seats={3}
      luggage="SMALL"
      photoUrl="https://example.test/v.jpg"
    />,
  );
  expect(view.getAllByText('23:30')).toHaveLength(1);
  expect(view.queryByText(/Dừng 0 phút/)).toBeNull();
  expect(view.getAllByText('Hồ Chí Minh')).toHaveLength(2);
  expect(view.getByText(/Dừng 15 phút · Rời 00:05, 18 Th10 2026/)).toBeTruthy();
  const photo = view.getByLabelText('Ảnh xe Vios');
  expect(photo.props.resizeMode).toBe('contain');
  await fireEvent(photo, 'error');
  expect(view.queryByLabelText('Ảnh xe Vios')).toBeNull();
});

it('keeps place names and distinct cities while shortening shared city aliases', () => {
  expect(
    itineraryLabels(['A, Long Bình, TP.HCM', 'B', 'C, Hồ Chí Minh, Việt Nam', 'D, HCMC']),
  ).toEqual(['A, Long Bình', 'B', 'C', 'D']);
  expect(
    itineraryLabels(['Nhà Văn hóa Sinh viên TP.HCM, Đông Hòa, Hồ Chí Minh', 'B, Hà Nội']),
  ).toEqual(['Nhà Văn hóa Sinh viên TP.HCM, Đông Hòa', 'B, Hà Nội']);
  expect(itineraryLabels(['A, Long Bình', 'B, Long Bình'])).toEqual([
    'A, Long Bình',
    'B, Long Bình',
  ]);
});

it('collapses consecutive duplicate place names', () => {
  expect(
    itineraryLabels(['Bến Thành, Bến Thành, Hồ Chí Minh', 'Dinh Độc Lập, Bến Thành, TP.HCM']),
  ).toEqual(['Bến Thành', 'Dinh Độc Lập, Bến Thành']);
});
