import { gql } from '@apollo/client';

export const CREATE_TRIP_MUTATION = gql`
  mutation CreateTrip($input: CreateTripInput!) {
    createTrip(input: $input) {
      id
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
      }
      stops {
        id
        sequenceOrder
        stopName
        stopAddress
        stopType
      }
      pricing {
        baseCostPerKm
        totalEstimatedFare
      }
    }
  }
`;
