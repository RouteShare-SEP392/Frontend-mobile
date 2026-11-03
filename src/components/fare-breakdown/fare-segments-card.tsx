import React from 'react';
import { FareCard, FareLine } from './fare-card';
import { formatFareKm } from '@/lib/fare-breakdown';
import type { FareSegment } from '@/types/fare-breakdown';

export function FareSegmentsCard({ segments }: { segments: FareSegment[] }) {
  return (
    <FareCard title="Các chặng">
      {segments.map((segment) => (
        <FareLine
          key={segment.id}
          label={segment.id}
          detail={formatFareKm(segment.distanceKm)}
          value={`${segment.passengerCount} khách`}
        />
      ))}
    </FareCard>
  );
}
