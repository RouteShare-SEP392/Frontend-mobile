import { gql } from '@apollo/client';

export const BOOKING_FIELDS = gql`
  fragment BookingFields on BookingDto {
    id
    bookingCode
    tripId
    isRecurringTrip
    status
    fareStatus
    totalAmount
    collectionState
    receiptConfirmedAt
    receiptMethod
    walletHeldVnd
    walletReleasedVnd
    walletOriginalHoldVnd
    farePlatformFeePercent
    pickupSurchargeVnd
    walletDriverCreditVnd
    exemptionReason
    supportsDropoffSettlement
    boardedAt
    alightedAt
    cancellationReasonCode
    cancellationExplanation
    seatsBooked
    estimatedTotalAmount
    estimatedFareDetails {
      pickupSurchargeVnd
      baseAmount
      platformFee
      platformFeePercent
      discountAmount
    }
    baseAmount
    discountPercent
    discountAmount
    platformFee
    estimatedDriverNetVnd
    driverNetAfterFeesVnd
    driverEarnings
    plannedPickupTime
    originalAcceptedPickupTime
    replacementTripId
    plannedDropoffTime
    pickupLabel
    dropoffLabel
    pickupMeetingLabel
    dropoffMeetingLabel
    pickupLatitude
    pickupLongitude
    dropoffLatitude
    dropoffLongitude
    expiresAt
    requestedAt
    confirmedAt
    rejectionReasonCode
    driverRejectionExplanation
    passengerDisplayName
    recurringEnrollment {
      enrollmentId
      status
      mode
    }
    driverDisplayName
    vehiclePhotoUrl
    driverAvatarUrl
    vehicleLabel
    vehiclePlate
  }
`;

export const BOOKING_PREVIEW_QUERY = gql`
  query BookingPreview($input: BookingPreviewInput!) {
    bookingPreview(input: $input) {
      pickupStopId
      dropoffStopId
      pickupStopArrivalTime
      meetingStopSuggestionLimit
      stopOptions {
        pickupAccessSeconds
        dropoffAccessSeconds
        pickupStopId
        dropoffStopId
        pickupTripLegId
        dropoffTripLegId
        pickupFraction
        dropoffFraction
        pickupMeetingLabel
        dropoffMeetingLabel
        plannedPickupTime
        plannedDropoffTime
        availableSeatsOnSegment
      }
      walletQuote {
        maximumVnd
        availableVnd
        reference
      }
      segmentDistanceMeters
      pickupWalk {
        meters
        seconds
        polyline
      }
      dropoffWalk {
        meters
        seconds
        polyline
      }
      segmentPolyline
      tripId
      pickupLabel
      dropoffLabel
      pickupMeetingLabel
      dropoffMeetingLabel
      requestedPickupLatitude
      requestedPickupLongitude
      requestedDropoffLatitude
      requestedDropoffLongitude
      pickupTripLegId
      pickupFraction
      pickupLatitude
      pickupLongitude
      plannedPickupTime
      dropoffTripLegId
      dropoffFraction
      dropoffLatitude
      dropoffLongitude
      plannedDropoffTime
      availableSeatsOnSegment
      seatsBooked
      estimatedTotalAmount
      originalEstimatedTotalAmount
      estimatedFareDetails {
        pickupSurchargeVnd
        distanceMeters
        costPerKm
        platformFeePercent
        baseAmount
        platformFee
        discountAmount
        roundingAdjustment
      }
      repeatPassengerDiscountPercent
    }
  }
`;

export const BOOKING_QUERY = gql`
  query Booking($id: ID!) {
    booking(id: $id) {
      ...BookingFields
      bookedDistanceMeters
      originalFareAmount
      estimatedFareDetails {
        pickupSurchargeVnd
        baseAmount
        platformFee
        discountAmount
      }
    }
  }
  ${BOOKING_FIELDS}
`;

export const MY_BOOKINGS_QUERY = gql`
  query MyBookings($scope: BookingListScope = PASSENGER, $first: Int = 20, $after: String) {
    myBookings(scope: $scope, first: $first, after: $after) {
      items {
        ...BookingFields
        vehicleType
      }
      hasNextPage
      endCursor
    }
  }
  ${BOOKING_FIELDS}
`;

export const DRIVER_TRIP_BOOKINGS_QUERY = gql`
  query DriverTripBookings($tripId: ID!, $status: BookingStatus, $first: Int = 20, $after: String) {
    driverTripBookings(tripId: $tripId, status: $status, first: $first, after: $after) {
      items {
        ...BookingFields
        originalFareAmount
        discountSource
      }
      hasNextPage
      endCursor
    }
  }
  ${BOOKING_FIELDS}
`;

export const MY_TRIP_PENDING_BOOKING_COUNTS_QUERY = gql`
  query MyTripPendingBookingCounts {
    myTripPendingBookingCounts {
      tripId
      count
    }
  }
`;

export const DRIVER_TRIP_SUMMARY_QUERY = gql`
  query DriverTripSummary($tripId: ID!) {
    driverTripSummary(tripId: $tripId) {
      finalizedTotalAmount
      platformFee
      driverEarnings
      collectedAmount
      netCollectedAmount
      driverWalletCredit
      walletPlatformCredit
      cashCollectedAmount
      cashPlatformFee
      walletFeeDebited
      walletFeeOutstanding
      collectedPlatformFee
      uncollectedAmount
      mapBookings {
        id
        passengerName
        seatsBooked
        pickupLabel
        dropoffLabel
        pickupMeetingLabel
        dropoffMeetingLabel
        plannedPickupTime
        plannedDropoffTime
        pickupLatitude
        pickupLongitude
        dropoffLatitude
        dropoffLongitude
      }
      totalSeats
      pendingCount
      nextPendingPickup
      confirmedCount
      passengerJourneys
      intervals {
        tripLegId
        startFraction
        endFraction
        fromLabel
        toLabel
        reservedSeats
        availableSeats
      }
    }
  }
`;

export const MY_UPCOMING_BOOKINGS_QUERY = gql`
  query MyUpcomingBookings {
    myUpcomingBookings {
      ...BookingFields
    }
  }
  ${BOOKING_FIELDS}
`;

export const BOOKING_STOP_CHOICES = gql`
  query BookingStopChoices($input: BookingPreviewInput!) {
    bookingStopChoices(input: $input) {
      meetingStopSuggestionLimit
      stopOptions {
        pickupAccessSeconds
        dropoffAccessSeconds
        pickupStopId
        dropoffStopId
        pickupTripLegId
        dropoffTripLegId
        pickupFraction
        dropoffFraction
        pickupMeetingLabel
        dropoffMeetingLabel
        plannedPickupTime
        plannedDropoffTime
        availableSeatsOnSegment
      }
    }
  }
`;
