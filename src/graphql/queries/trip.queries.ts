import { gql } from '@apollo/client';

export const MY_PUBLISHED_TRIPS_QUERY = gql`
  query MyPublishedTrips($status: TripStatus) {
    myPublishedTrips(status: $status) {
      id
      departureTime
      estimatedArrivalTime
      actualStartedAt
      actualCompletedAt
      totalSeatsOffered
      availableSeats
      totalDistanceKm
      totalDurationMinutes
      status
      cancellationReason
      recurringTemplateId
      historyNetCollectedAmount
      vehicle {
        id
        make
        model
        plateNumber
        vehicleType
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

export const TRIP_DETAIL_QUERY = gql`
  query TripDetail($id: ID!) {
    tripDetail(id: $id) {
      bookingPointPolicy
      id
      recurringTemplateId
      recurringOccurrenceId
      driverId
      revision
      originalDepartureTime
      replacementTripId
      departureTime
      estimatedArrivalTime
      actualStartedAt
      actualCompletedAt
      totalSeatsOffered
      availableSeats
      luggageAllowed
      isInstantBooking
      totalDistanceKm
      totalDurationMinutes
      routePolyline
      status
      cancellationReason
      driverNotes
      driver {
        id
        fullName
        avatarUrl
        ratingAsDriver
        reviewCountAsDriver
        totalRidesAsDriver
        phone
      }
      vehicle {
        id
        make
        model
        plateNumber
        vehicleType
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

export const LEGACY_SEARCH_TRIPS_QUERY = gql`
  query SearchTrips($input: SearchTripsInput!) {
    searchTrips: searchTripsForPassenger(input: $input) {
      originalEstimatedTotalAmount
      estimatedTotalAmount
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
      isBestMatch
      nearestPickupDistanceKm
      pickupWalk {
        meters
        seconds
      }
      dropoffWalk {
        meters
        seconds
      }
      nearestDropoffDistanceKm
      hasStopChoices
      nearestDropoffLabel
      nearestPickupLabel
      trip {
        id
        recurringTemplateId
        departureTime
        estimatedArrivalTime
        totalSeatsOffered
        availableSeats
        luggageAllowed
        isInstantBooking
        bookingPointPolicy
        totalDistanceKm
        totalDurationMinutes
        status
        driverNotes
        driver {
          id
          fullName
          avatarUrl
          ratingAsDriver
          reviewCountAsDriver
          totalRidesAsDriver
          phone
        }
        vehicle {
          id
          make
          vehicleType
          model
          color
          plateNumber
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
  }
`;

export const SEARCH_TRIPS_QUERY = gql`
  query GroupedSearchTrips($input: SearchTripsInput!) {
    searchTrips: searchTripsForPassenger(input: $input) {
      originalEstimatedTotalAmount
      estimatedTotalAmount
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
      isBestMatch
      nearestPickupDistanceKm
      segmentPolyline
      pickupWalk {
        polyline
        meters
        seconds
      }
      dropoffWalk {
        polyline
        meters
        seconds
      }
      nearestDropoffDistanceKm
      hasStopChoices
      nearestDropoffLabel
      nearestPickupLabel
      meetingStopSuggestionLimit
      hasMoreStopChoices
      suggestedOptions {
        pickupStopId
        dropoffStopId
        originalEstimatedTotalAmount
        estimatedTotalAmount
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
        isBestMatch
        nearestPickupDistanceKm
        segmentPolyline
        pickupWalk {
          polyline
          meters
          seconds
        }
        dropoffWalk {
          polyline
          meters
          seconds
        }
        nearestDropoffDistanceKm
        hasStopChoices
        nearestDropoffLabel
        nearestPickupLabel
      }
      trip {
        id
        revision
        recurringTemplateId
        departureTime
        estimatedArrivalTime
        totalSeatsOffered
        availableSeats
        luggageAllowed
        isInstantBooking
        bookingPointPolicy
        totalDistanceKm
        totalDurationMinutes
        status
        driverNotes
        driver {
          id
          fullName
          avatarUrl
          ratingAsDriver
          reviewCountAsDriver
          totalRidesAsDriver
          phone
        }
        vehicle {
          id
          make
          vehicleType
          model
          color
          plateNumber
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
  }
`;

export const OPTION_ROUTE_QUERY = gql`
  query OptionRoute($id: ID!) {
    tripDetail(id: $id) {
      id
      revision
      routePolyline
      totalDistanceKm
      totalDurationMinutes
    }
  }
`;
