export interface FareSegment {
  id: string;
  distanceKm: number;
  passengerCount: number;
}

export interface PassengerFare {
  passengerId: string;
  name: string;
  segmentIds: string[];
  distanceKm: number;
  baseAmount: number;
  /** αS — discount from co-riders who joined later. */
  coRiderDiscount: number;
  /** βS — discount for joining an already shared segment. */
  newPassengerDiscount: number;
  roundingAdjustment: number;
  finalAmount: number;
  /** Most the passenger can be charged while the fare is an estimate. */
  maxAmount: number;
}

export interface StopBonus {
  id: string;
  stopLabel: string;
  /** γS — driver bonus for this stop. */
  amount: number;
}

export interface FareChange {
  id: string;
  passengerId: string;
  changedAt: string;
  previousAmount: number | null;
  newAmount: number;
  reason: string;
}

export interface FareBreakdown {
  ratePerKm: number;
  segments: FareSegment[];
  passengers: PassengerFare[];
  stopBonuses: StopBonus[];
  incomeCap: number;
  platformFee: number;
  history: FareChange[];
}

export type FareViewerRole = 'DRIVER' | 'PASSENGER';
