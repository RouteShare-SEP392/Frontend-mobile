import { gql } from '@apollo/client';

export const MY_PUBLISHED_TRIPS_QUERY = gql`
  query MyPublishedTrips($status: TripStatus) {
    myPublishedTrips(status: $status) {
      id
      departureTime
      estimatedArrivalTime
      totalSeatsOffered
      availableSeats
      totalDistanceKm
      totalDurationMinutes
      status
      vehicle {
        id
        make
        model
        plateNumber
        color
        photoUrl
      }
      stops {
        id
        sequenceOrder
        stopName
        stopAddress
        stopType
        latitude
        longitude
      }
      pricing {
        id
        baseCostPerKm
        totalEstimatedFare
      }
    }
  }
`;

export const TRIP_DETAIL_QUERY = gql`
  query TripDetail($id: ID!) {
    tripDetail(id: $id) {
      id
      driverId
      departureTime
      estimatedArrivalTime
      totalSeatsOffered
      availableSeats
      luggageAllowed
      isInstantBooking
      totalDistanceKm
      totalDurationMinutes
      status
      driverNotes
      driver {
        id
        fullName
        avatarUrl
        ratingAsDriver
        totalRidesAsDriver
        phone
      }
      vehicle {
        id
        make
        model
        plateNumber
        color
        photoUrl
      }
      stops {
        id
        sequenceOrder
        stopName
        stopAddress
        stopType
        latitude
        longitude
        plannedArrivalTime
        plannedDepartureTime
      }
      pricing {
        id
        baseCostPerKm
        totalEstimatedFare
      }
    }
  }
`;
