import { gql } from '@apollo/client';
const scopeFields = gql`
  fragment RecurringScopeFields on RecurringScopeView {
    weekdays
    seatsBooked
    pickup {
      latitude
      longitude
    }
    dropoff {
      latitude
      longitude
    }
    pickupLabel
    dropoffLabel
    pickupWindowStart
    pickupWindowEnd
    maxCostPerKm
  }
`;
export const enrollmentFields = gql`
  fragment RecurringEnrollmentFields on RecurringEnrollmentView {
    id
    templateId
    passengerId
    mode
    status
    version
    templateVersion
    createdAt
    approvedAt
    stoppedAt
    nextBookedDropoffAt
    retainedUpcomingDates
    stoppedByDriver
    waitingForTrips
    passengerName
    originName
    destinationName
    scope {
      ...RecurringScopeFields
    }
    pendingWeekdays
    approvedScope {
      ...RecurringScopeFields
    }
  }
  ${scopeFields}
`;
export const MY_RECURRING_ENROLLMENTS = gql`
  query MyRecurringEnrollments($first: Int = 20, $after: String) {
    myRecurringEnrollments(first: $first, after: $after) {
      items {
        ...RecurringEnrollmentFields
      }
      hasNextPage
      endCursor
    }
  }
  ${enrollmentFields}
`;
export const DRIVER_RECURRING_ENROLLMENTS = gql`
  query DriverRecurringEnrollments($templateId: ID!, $first: Int = 20, $after: String) {
    driverRecurringEnrollments(templateId: $templateId, first: $first, after: $after) {
      items {
        passengerAvatarUrl
        ...RecurringEnrollmentFields
      }
      hasNextPage
      endCursor
    }
  }
  ${enrollmentFields}
`;
export const RECURRING_ENROLLMENT = gql`
  query RecurringEnrollment($enrollmentId: ID!) {
    recurringEnrollment(enrollmentId: $enrollmentId) {
      driverName
      driverAvatarUrl
      vehicleModel
      ...RecurringEnrollmentFields
    }
  }
  ${enrollmentFields}
`;
export const RECURRING_ENROLLMENT_DATES = gql`
  query RecurringEnrollmentOccurrences($enrollmentId: ID!, $first: Int = 20, $after: String) {
    recurringEnrollmentOccurrences(enrollmentId: $enrollmentId, first: $first, after: $after) {
      items {
        id
        occurrenceId
        tripId
        currentTripId
        bookingId
        localDate
        state
        reasonCode
        priorityUntil
        releasedAt
        releaseReason
        seatsBooked
        tripStatus
        departureTime
        replacementTripId
        bookingStatus
        plannedPickupTime
        plannedDropoffTime
        acceptedScope {
          ...RecurringScopeFields
        }
      }
      hasNextPage
      endCursor
    }
  }
  ${scopeFields}
`;
export const RECURRING_EXCEPTIONS = gql`
  query RecurringEnrollmentExceptions($enrollmentId: ID!) {
    recurringEnrollmentExceptions(enrollmentId: $enrollmentId) {
      id
      fromLocalDate
      throughLocalDate
      reason
    }
  }
`;
export const RECURRING_SCHEDULE = gql`
  query RecurringSchedule($templateId: ID!, $first: Int = 20, $after: String) {
    recurringSchedule(templateId: $templateId, first: $first, after: $after) {
      template {
        id
        version
        weekdays
        localTime
        originName
        destinationName
        costPerKm
        totalSeatsOffered
        vehicleType
        registrationStatus
      }
      items {
        id
        localDate
        tripId
        status
        departureTime
        estimatedArrivalTime
        totalSeatsOffered
        canBook
        publishedAt
      }
      hasNextPage
      endCursor
    }
  }
`;
export const REQUEST_RECURRING_ENROLLMENT = gql`
  mutation RequestRecurringEnrollment($input: RequestRecurringEnrollmentInput!) {
    requestRecurringEnrollment(input: $input) {
      ...RecurringEnrollmentFields
    }
  }
  ${enrollmentFields}
`;
export const APPROVE_RECURRING_ENROLLMENT = gql`
  mutation ApproveRecurringEnrollment($input: EnrollmentMutationInput!) {
    approveRecurringEnrollment(input: $input) {
      ...RecurringEnrollmentFields
    }
  }
  ${enrollmentFields}
`;
export const REJECT_RECURRING_ENROLLMENT = gql`
  mutation RejectRecurringEnrollment($input: RejectRecurringEnrollmentInput!) {
    rejectRecurringEnrollment(input: $input) {
      ...RecurringEnrollmentFields
    }
  }
  ${enrollmentFields}
`;
export const STOP_RECURRING_ENROLLMENT = gql`
  mutation StopRecurringEnrollment($input: EnrollmentMutationInput!) {
    stopRecurringEnrollment(input: $input) {
      ...RecurringEnrollmentFields
    }
  }
  ${enrollmentFields}
`;
export const CHANGE_RECURRING_MODE = gql`
  mutation UpdateRecurringEnrollmentMode($input: ChangeRecurringEnrollmentModeInput!) {
    updateRecurringEnrollmentMode(input: $input) {
      ...RecurringEnrollmentFields
    }
  }
  ${enrollmentFields}
`;
export const RENEW_RECURRING_CONSENT = gql`
  mutation RenewRecurringEnrollmentConsent($input: RenewRecurringConsentInput!) {
    renewRecurringEnrollmentConsent(input: $input) {
      ...RecurringEnrollmentFields
    }
  }
  ${enrollmentFields}
`;
export const SKIP_RECURRING_DATES = gql`
  mutation SkipRecurringDates($input: SkipRecurringDatesInput!) {
    skipRecurringDates(input: $input) {
      ...RecurringEnrollmentFields
    }
  }
  ${enrollmentFields}
`;
export const ACCEPT_RECURRING_INVITATION = gql`
  mutation AcceptRecurringInvitation($input: RecurringInvitationActionInput!) {
    acceptRecurringInvitation(input: $input) {
      enrollmentId
      occurrenceId
      state
      reasonCode
      bookingId
    }
  }
`;
export const DECLINE_RECURRING_INVITATION = gql`
  mutation DeclineRecurringInvitation($input: RecurringInvitationActionInput!) {
    declineRecurringInvitation(input: $input) {
      enrollmentId
      occurrenceId
      state
      reasonCode
      bookingId
    }
  }
`;
export const PREPARE_RECURRING_CANCELLATION = gql`
  mutation PrepareRecurringCancellation($enrollmentId: ID!) {
    prepareRecurringCancellation(enrollmentId: $enrollmentId) {
      enrollmentId
      previewToken
      bookings {
        bookingId
        localDate
        eligible
        reason
      }
    }
  }
`;
export const CANCEL_RECURRING_BOOKINGS = gql`
  mutation CancelRecurringBookings($input: CancelRecurringBookingsInput!) {
    cancelRecurringBookings(input: $input) {
      enrollmentId
      stopped
      outcomes {
        bookingId
        state
        reason
      }
    }
  }
`;

export const UPDATE_RECURRING_WEEKDAYS = gql`
  mutation UpdateRecurringWeekdays($input: UpdateRecurringWeekdaysInput!) {
    updateRecurringWeekdays(input: $input) {
      id
      version
      pendingWeekdays
    }
  }
`;
