import { restStopsOnSegment } from '@/lib/stored-trip-itinerary';
import { TripResult } from '@/mocks/search-trips-mock';
import { TripSearchMatchGql } from '@/types/trip-search';
import { formatTime } from '@/lib/format-date';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatHHmm(isoDateString?: string | null): string {
  if (!isoDateString) return '00:00';
  return formatTime(isoDateString);
}

export function adaptSearchMatches(matches: TripSearchMatchGql[]): TripResult[] {
  return matches.map((match) => {
    const trip = match.trip;
    const sortedStops = [...(trip.stops || [])].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
    const firstStop = sortedStops[0];
    const lastStop = sortedStops[sortedStops.length - 1];

    const driverName = trip.driver?.fullName || 'Tài xế RouteShare';
    const vehicleName = trip.vehicle
      ? `${trip.vehicle.make} ${trip.vehicle.model}`.trim()
      : 'Xe ô tô';

    return {
      id: trip.id,
      tripCode: `#RS-${trip.id.slice(-4).toUpperCase()}`,
      driver: {
        id: trip.driver?.id || '',
        name: driverName,
        initials: getInitials(driverName),
        avatarUrl: trip.driver?.avatarUrl || undefined,
        rating: trip.driver?.ratingAsDriver || 5.0,
        reviewCount: trip.driver?.totalRidesAsDriver || 0,
        completedTripsCount: trip.driver?.totalRidesAsDriver || 0,
        phone: trip.driver?.phone || '',
        vehicleName,
        vehicleColor: trip.vehicle?.color || 'Trắng',
        vehiclePlate: trip.vehicle?.plateNumber || 'Chưa cập nhật',
        isVerified: true,
      },
      departureTime: formatHHmm(trip.departureTime),
      departureAt: trip.departureTime,
      scheduledRestStops: restStopsOnSegment(trip.stops ?? []),
      timeFlexibility: 'đúng giờ',
      routeDeviation: `~ ${match.nearestPickupDistanceKm.toFixed(1)} km`,
      pickupPoint: match.nearestPickupLabel || firstStop?.stopName || 'Điểm đón',
      dropoffPoint: lastStop?.stopName || 'Điểm trả',
      availableSeats: trip.availableSeats,
      totalDistanceKm: trip.totalDistanceKm || 0,
      isBestMatch: match.isBestMatch,
      nearestPickup: {
        label: match.nearestPickupLabel || firstStop?.stopName || 'Điểm đón',
        time: formatHHmm(firstStop?.plannedDepartureTime || trip.departureTime),
        distanceKm: match.nearestPickupDistanceKm,
      },
    };
  });
}
