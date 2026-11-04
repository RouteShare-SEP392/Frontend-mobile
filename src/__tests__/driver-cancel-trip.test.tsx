import React from 'react';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { CancelledTripMockCard } from '@/components/trip-detail/cancelled-trip-mock-card';
import { DriverCancelTrip } from '@/components/trip-detail/driver-cancel-trip';
import { PublishedTripCard } from '@/components/trips/published-trip-card';
import { TRUST_IMPACT_TEXT, tripCancelImpact } from '@/lib/trip-cancellation';
import { useMockTripCancellationsStore } from '@/stores/use-mock-trip-cancellations-store';
import type { PublishedTrip } from '@/types/published-trip';

const HOUR = 60 * 60 * 1000;
const LABEL = 'Lý do hủy chuyến, bắt buộc';
const store = () => useMockTripCancellationsStore.getState();

const setup = async (over: Partial<React.ComponentProps<typeof DriverCancelTrip>> = {}) =>
  render(
    <DriverCancelTrip
      tripId="t"
      status="PUBLISHED"
      departureTime={new Date(Date.now() + 5 * HOUR).toISOString()}
      counts={{ confirmedCount: 2, pendingCount: 1 }}
      refetchCounts={jest.fn(async () => ({}))}
      refetchStatus={jest.fn(async () => 'PUBLISHED')}
      {...over}
    />,
  );

beforeEach(() => store().resetCancellations());

describe('trust impact', () => {
  const now = Date.parse('2026-11-04T00:00:00Z');
  const at = (hours: number) => new Date(now + hours * HOUR).toISOString();

  it('deducts nothing without confirmed passengers, even close to departure', () => {
    expect(tripCancelImpact(at(1), 0, now)).toBe('none');
  });

  it('doubles the deduction within 2 hours of departure', () => {
    expect(tripCancelImpact(at(3), 1, now)).toBe('standard');
    expect(tripCancelImpact(at(2), 1, now)).toBe('doubled');
    expect(tripCancelImpact(at(-1), 1, now)).toBe('doubled');
  });
});

describe('cancel flow', () => {
  it.each(['DRAFT', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'EXPIRED'])(
    'hides the action for a %s trip',
    async (status) => {
      const ui = await setup({ status });
      expect(ui.queryByText('Hủy chuyến')).toBeNull();
    },
  );

  it('shows real counts and the mock notice, and requires a reason', async () => {
    const ui = await setup();
    await fireEvent.press(ui.getByText('Hủy chuyến'));
    expect(ui.getByText(/2 đặt chỗ đã xác nhận, 1 yêu cầu/)).toBeTruthy();
    expect(ui.getByText(/Bản mô phỏng/)).toBeTruthy();
    expect(ui.getByText(TRUST_IMPACT_TEXT.standard)).toBeTruthy();

    await fireEvent.changeText(ui.getByLabelText(LABEL), '   ');
    await fireEvent.press(ui.getByText('Xác nhận hủy'));
    expect(store().cancellations.t).toBeUndefined();

    await fireEvent.changeText(ui.getByLabelText(LABEL), ' Xe hỏng ');
    await fireEvent.press(ui.getByText('Xác nhận hủy'));
    await waitFor(() =>
      expect(store().cancellations.t).toEqual({
        reason: 'Xe hỏng',
        impact: 'standard',
        confirmedCount: 2,
        pendingCount: 1,
      }),
    );
    expect(ui.queryByLabelText(LABEL)).toBeNull();
  });

  it('changes nothing when the driver keeps the trip', async () => {
    const ui = await setup();
    await fireEvent.press(ui.getByText('Hủy chuyến'));
    await fireEvent.changeText(ui.getByLabelText(LABEL), 'Bận việc');
    await fireEvent.press(ui.getByText('Giữ chuyến'));
    expect(store().cancellations.t).toBeUndefined();
    expect(ui.queryByLabelText(LABEL)).toBeNull();
  });

  it('rejects a trip that started after the dialog opened', async () => {
    const ui = await setup({ refetchStatus: jest.fn(async () => 'IN_PROGRESS') });
    await fireEvent.press(ui.getByText('Hủy chuyến'));
    await fireEvent.changeText(ui.getByLabelText(LABEL), 'Bận việc');
    await fireEvent.press(ui.getByText('Xác nhận hủy'));
    await waitFor(() => expect(ui.getByText(/không thể hủy/)).toBeTruthy());
    expect(store().cancellations.t).toBeUndefined();
  });

  it('does not cancel when the trip status cannot be checked', async () => {
    const ui = await setup({
      refetchStatus: jest.fn(async () => {
        throw new Error('Network request failed');
      }),
    });
    await fireEvent.press(ui.getByText('Hủy chuyến'));
    await fireEvent.changeText(ui.getByLabelText(LABEL), 'Bận việc');
    await fireEvent.press(ui.getByText('Xác nhận hủy'));
    await waitFor(() => expect(ui.getByText(/Chưa kiểm tra được/)).toBeTruthy());
    expect(store().cancellations.t).toBeUndefined();
  });

  it('never claims zero passengers before the counts load', async () => {
    const ui = await setup({
      counts: undefined,
      refetchCounts: jest.fn(async () => {
        throw new Error('Network request failed');
      }),
    });
    await fireEvent.press(ui.getByText('Hủy chuyến'));
    await waitFor(() => expect(ui.getByText(/Chưa tải được số khách/)).toBeTruthy());
    await fireEvent.changeText(ui.getByLabelText(LABEL), 'Bận việc');
    await fireEvent.press(ui.getByText('Xác nhận hủy'));
    expect(store().cancellations.t).toBeUndefined();
    expect(ui.queryByText(TRUST_IMPACT_TEXT.none)).toBeNull();
  });
});

describe('cancelled state', () => {
  const cancellation = {
    reason: 'Xe hỏng',
    impact: 'doubled' as const,
    confirmedCount: 1,
    pendingCount: 0,
  };
  const trip = (status: string) =>
    ({
      id: 't',
      status,
      departureTime: '2099-01-01T00:00:00Z',
      stops: [],
    }) as unknown as PublishedTrip;

  it('says the real trip is still open and can be undone', async () => {
    const onUndo = jest.fn();
    const ui = await render(<CancelledTripMockCard cancellation={cancellation} onUndo={onUndo} />);
    expect(ui.getByText(/Chuyến thật vẫn đang mở/)).toBeTruthy();
    await fireEvent.press(ui.getByText('Hoàn tác mô phỏng'));
    expect(onUndo).toHaveBeenCalledTimes(1);
  });

  it('marks only a still-published trip card as mock cancelled', async () => {
    await act(async () => store().cancelTrip('t', cancellation));
    const published = await render(
      <PublishedTripCard trip={trip('PUBLISHED')} onOpen={jest.fn()} />,
    );
    expect(published.getByText('Đã hủy (mô phỏng)')).toBeTruthy();
    const started = await render(
      <PublishedTripCard trip={trip('IN_PROGRESS')} onOpen={jest.fn()} />,
    );
    expect(started.queryByText('Đã hủy (mô phỏng)')).toBeNull();
    expect(started.getByText('Đang di chuyển')).toBeTruthy();
  });

  it('undo removes only that trip', async () => {
    await act(async () => {
      store().cancelTrip('t', cancellation);
      store().cancelTrip('other', cancellation);
      store().undoCancel('t');
    });
    expect(Object.keys(store().cancellations)).toEqual(['other']);
  });
});
