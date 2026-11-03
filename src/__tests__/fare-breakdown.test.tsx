import React from 'react';
import { render } from '@testing-library/react-native';
import { FareBreakdownContent } from '@/components/fare-breakdown/fare-breakdown-content';
import { driverIncome, resolveFareAccess } from '@/lib/fare-breakdown';
import { MOCK_FARE_BREAKDOWN as breakdown } from '@/mocks/fare-breakdown-mock-data';

const trip = { id: 't', status: 'PUBLISHED', driver: { id: 'driver' } };
const booking = { tripId: 't', status: 'CONFIRMED', fareStatus: 'ESTIMATED' } as const;

describe('resolveFareAccess', () => {
  it('gives the trip driver the driver view without needing a booking', () => {
    expect(resolveFareAccess('driver', trip, undefined)).toEqual({
      role: 'DRIVER',
      estimated: true,
    });
    expect(
      resolveFareAccess('driver', { ...trip, status: 'COMPLETED' }, undefined)?.estimated,
    ).toBe(false);
  });
  it('labels a passenger fare as an estimate until it is finalized', () => {
    expect(resolveFareAccess('p', trip, booking)).toEqual({ role: 'PASSENGER', estimated: true });
    expect(resolveFareAccess('p', trip, { ...booking, fareStatus: 'FINALIZED' })?.estimated).toBe(
      false,
    );
  });
  it('denies users with no booking, another trip or a booking that lost its seat', () => {
    expect(resolveFareAccess('p', trip, undefined)).toBeNull();
    expect(resolveFareAccess('p', trip, { ...booking, tripId: 'other' })).toBeNull();
    expect(resolveFareAccess('p', trip, { ...booking, status: 'CANCELLED' })).toBeNull();
    expect(resolveFareAccess(undefined, trip, booking)).toBeNull();
  });
});

describe('sample fare figures', () => {
  it.each(breakdown.passengers)('$name adds up from base fare to rounded final', (fare) => {
    expect(fare.distanceKm).toBeCloseTo(
      fare.segmentIds.reduce(
        (km, id) => km + breakdown.segments.find((s) => s.id === id)!.distanceKm,
        0,
      ),
    );
    expect(fare.baseAmount).toBeCloseTo(breakdown.ratePerKm * fare.distanceKm);
    expect(
      fare.baseAmount - fare.coRiderDiscount - fare.newPassengerDiscount + fare.roundingAdjustment,
    ).toBe(fare.finalAmount);
    expect(fare.finalAmount % 1000).toBe(0);
    expect(fare.finalAmount).toBeLessThanOrEqual(fare.maxAmount);
  });
  it('deducts the platform fee from the driver, within the income cap', () => {
    const { totalFares, income } = driverIncome(breakdown);
    expect(totalFares).toBe(133000);
    expect(income).toBe(114880);
    expect(totalFares).toBeLessThanOrEqual(breakdown.incomeCap);
  });
  it('ends each passenger history on their current fare', () => {
    breakdown.passengers.forEach((fare) => {
      const own = breakdown.history.filter((c) => c.passengerId === fare.passengerId);
      expect(own[own.length - 1].newAmount).toBe(fare.finalAmount);
    });
  });
});

describe('FareBreakdownContent', () => {
  it('shows a passenger only their own fare and history', async () => {
    const ui = await render(
      <FareBreakdownContent
        access={{ role: 'PASSENGER', estimated: false }}
        breakdown={breakdown}
      />,
    );
    expect(ui.getByText('Chi phí của bạn')).toBeTruthy();
    expect(ui.getAllByText(/67\.000/).length).toBeGreaterThan(0);
    expect(ui.queryByText('Khách 2')).toBeNull();
    expect(ui.queryByText(/66\.000/)).toBeNull();
    expect(ui.queryByText('Phí nền tảng')).toBeNull();
    expect(ui.queryByText('Thu nhập')).toBeNull();
    expect(ui.queryByText('Trần thu nhập')).toBeNull();
  });
  it('shows the driver all fares, income figures and history', async () => {
    const ui = await render(
      <FareBreakdownContent access={{ role: 'DRIVER', estimated: false }} breakdown={breakdown} />,
    );
    expect(ui.getByText('Khách 1')).toBeTruthy();
    expect(ui.getByText('Khách 2')).toBeTruthy();
    expect(ui.getByText('Phí nền tảng')).toBeTruthy();
    expect(ui.getByText(/114\.880/)).toBeTruthy();
    expect(ui.getByText('Khách 2 · Đặt chỗ, ghép chặng P2')).toBeTruthy();
  });
  it('labels an estimate with the most the passenger will pay', async () => {
    const ui = await render(
      <FareBreakdownContent
        access={{ role: 'PASSENGER', estimated: true }}
        breakdown={breakdown}
      />,
    );
    expect(ui.getByText('Trả tối đa')).toBeTruthy();
    expect(ui.getAllByText('Ước tính').length).toBeGreaterThan(0);
  });
});
