import React from 'react';
import type { RecurringTemplate } from '@/graphql/recurring/recurring-trips';
import { ItineraryTimeline } from '@/components/common/itinerary-timeline';
import { recurringWeekdays } from '@/lib/recurring-enrollment-labels';

export function weekdaySummary(weekdays: number[]) {
  const days = [...weekdays].map((day) => day || 7).sort((a, b) => a - b);
  const names = days.map((day) => recurringWeekdays[day % 7]);
  return days.length >= 3 && days.every((day, index) => day === days[0] + index)
    ? names[0] + ' – ' + names[names.length - 1]
    : names.join(', ');
}

export function TemplateItinerary({ template: t }: { template: RecurringTemplate }) {
  const saved = t.schedulePoints;
  const points: NonNullable<RecurringTemplate['schedulePoints']> = saved?.length
    ? saved
    : [
        { sequenceOrder: 0, stopName: t.originName, stopAddress: t.originAddress },
        ...(t.restStopNames ?? []).map((stopName, i) => ({ stopName, sequenceOrder: i + 1 })),
        {
          sequenceOrder: (t.restStopNames?.length ?? 0) + 1,
          stopName: t.destinationName,
          stopAddress: t.destinationAddress,
        },
      ];
  return (
    <ItineraryTimeline
      recurring
      collapsible
      points={points.map(
        ({ stopName, stopAddress, plannedArrivalTime, plannedDepartureTime }, i) => {
          const name = stopName.trim(),
            address = stopAddress?.trim();
          return {
            label:
              address && address.toLowerCase().startsWith(name.toLowerCase())
                ? address
                : [name, address].filter(Boolean).join(', '),
            arrivalIso: plannedArrivalTime,
            departureIso: plannedDepartureTime,
            time: i === 0 && !plannedDepartureTime ? t.localTime.slice(0, 5) : undefined,
          };
        },
      )}
    />
  );
}
