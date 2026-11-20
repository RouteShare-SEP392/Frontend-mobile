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
        label="Điểm nghỉ"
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
