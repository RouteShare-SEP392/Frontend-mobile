import type { FareBreakdown } from '@/types/fare-breakdown';

/**
 * Sample trip: P2 is shared, leaving a 60.000 đ surplus (S) split into
 * αS 30.000 đ, βS 18.000 đ and γS 12.000 đ.
 */
export const MOCK_FARE_BREAKDOWN: FareBreakdown = {
  ratePerKm: 3000,
  segments: [
    { id: 'P1', distanceKm: 12.3, passengerCount: 1 },
    { id: 'P2', distanceKm: 20, passengerCount: 2 },
    { id: 'P3', distanceKm: 8.1, passengerCount: 1 },
  ],
  passengers: [
    {
      passengerId: 'passenger-1',
      name: 'Khách 1',
      segmentIds: ['P1', 'P2'],
      distanceKm: 32.3,
      baseAmount: 96900,
      coRiderDiscount: 30000,
      newPassengerDiscount: 0,
      roundingAdjustment: 100,
      finalAmount: 67000,
      maxAmount: 97000,
    },
    {
      passengerId: 'passenger-2',
      name: 'Khách 2',
      segmentIds: ['P2', 'P3'],
      distanceKm: 28.1,
      baseAmount: 84300,
      coRiderDiscount: 0,
      newPassengerDiscount: 18000,
      roundingAdjustment: -300,
      finalAmount: 66000,
      maxAmount: 84000,
    },
  ],
  stopBonuses: [{ id: 'stop-1', stopLabel: 'Điểm đón Khách 2', amount: 12000 }],
  incomeCap: 150000,
  platformFee: 18120,
  history: [
    {
      id: 'change-1',
      passengerId: 'passenger-1',
      changedAt: '2026-10-25T01:15:00Z',
      previousAmount: null,
      newAmount: 97000,
      reason: 'Đặt chỗ',
    },
    {
      id: 'change-2',
      passengerId: 'passenger-2',
      changedAt: '2026-10-25T03:40:00Z',
      previousAmount: null,
      newAmount: 66000,
      reason: 'Đặt chỗ, ghép chặng P2',
    },
    {
      id: 'change-3',
      passengerId: 'passenger-1',
      changedAt: '2026-10-25T03:40:00Z',
      previousAmount: 97000,
      newAmount: 67000,
      reason: 'Có khách mới ghép chặng P2',
    },
  ],
};
