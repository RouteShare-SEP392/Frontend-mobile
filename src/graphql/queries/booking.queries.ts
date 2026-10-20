import { gql } from '@apollo/client';

export const MY_BOOKINGS_QUERY = gql`
  query MyBookings($status: BookingStatus) {
    myBookings(status: $status) {
      id
      bookingCode
      tripId
      seatsBooked
      totalAmount
      status
      confirmedAt
      myRating
      createdAt
      trip {
        id
        departureTime
        estimatedArrivalTime
        status
        driver {
          id
          fullName
          avatarUrl
          phone
        }
        vehicle {
          id
          make
          model
          plateNumber
          color
        }
      }
      pickupStop {
        id
        stopName
        stopAddress
        latitude
        longitude
      }
      dropoffStop {
        id
        stopName
        stopAddress
        latitude
        longitude
      }
    }
  }
`;

export const TRIP_BOOKINGS_QUERY = gql`
  query TripBookings($tripId: ID!) {
    tripBookings(tripId: $tripId) {
      id
      bookingCode
      seatsBooked
      totalAmount
      status
      createdAt
      passenger {
        id
        fullName
        avatarUrl
        phone
      }
      pickupStop {
        id
        stopName
        stopAddress
      }
      dropoffStop {
        id
        stopName
        stopAddress
      }
    }
  }
`;

export const BOOKING_DETAIL_QUERY = gql`
  query BookingDetail($id: ID!) {
    bookingDetail(id: $id) {
      id
      bookingCode
      tripId
      seatsBooked
      totalAmount
      status
      confirmedAt
      cancelledAt
      cancellationReason
      myRating
      createdAt
      trip {
        id
        departureTime
        estimatedArrivalTime
        status
        driver {
          id
          fullName
          avatarUrl
          phone
        }
        vehicle {
          id
          make
          model
          plateNumber
          color
        }
      }
      pickupStop {
        id
        stopName
        stopAddress
        latitude
        longitude
      }
      dropoffStop {
        id
        stopName
        stopAddress
        latitude
        longitude
      }
    }
  }
`;
