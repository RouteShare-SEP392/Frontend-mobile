import { gql } from '@apollo/client';
export const ACTIVE_TRIP_FIELDS = gql`
  fragment ActiveTripFields on ActiveTripView {
    tripId
    vehicleType
    supportsDropoffSettlement
    uncollectedBookings {
      baseAmount
      discountPercent
      discountAmount
      platformFee
      driverEarnings
      driverNetAfterFeesVnd
      pickupSurchargeVnd
      bookingId
      passengerName
      totalAmount
    }
    viewerId
    nextMilestoneId
    allowedActions
    actionBlockedReason
    role
    canCancelBeforeBoarding
    bookingId
    boardedAt
    proximityMeters
    status
    actualStartedAt
    fullRoutePolyline
    routePolyline
    positionQuality
    pendingCount
    viewerPollSeconds
    uploadSeconds
    stationarySeconds
    gpsMaxAgeSeconds
    distanceToNextMeters
    position {
      latitude
      longitude
      accuracyMeters
      sampledAt
      bearing
    }
    milestones {
      id
      type
      label
      latitude
      longitude
      routeMeters
      appointment
      eta
      seats
      passengerName
      passengerPhone
      passengerAvatarUrl
      bookingId
      arrivedAt
      zeroWait
      restArrivedAt
      restDepartureAt
    }
  }
`;
export const ACTIVE_TRIP_QUERY = gql`
  query ActiveTrip($tripId: ID!, $bookingId: ID) {
    activeTrip(tripId: $tripId, bookingId: $bookingId) {
      ...ActiveTripFields
    }
  }
  ${ACTIVE_TRIP_FIELDS}
`;
export const MY_ACTIVE_TRIPS_QUERY = gql`
  query MyActiveTrips {
    myActiveTrips {
      ...ActiveTripFields
    }
  }
  ${ACTIVE_TRIP_FIELDS}
`;
export const START_TRIP_MUTATION = gql`
  mutation StartTrip($tripId: ID!) {
    startTrip(tripId: $tripId) {
      id
      status
      actualStartedAt
    }
  }
`;
export const UPDATE_TRIP_POSITION = gql`
  mutation UpdateTripPosition($tripId: ID!, $input: DriverPositionInput!) {
    updateTripPosition(tripId: $tripId, input: $input)
  }
`;
