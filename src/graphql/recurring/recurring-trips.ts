import { gql } from '@apollo/client';
export interface RecurringTemplate {
  publicationMode?: 'REMINDER_ONLY' | 'AUTOMATIC' | null;
  nextCheckAt?: string | null;
  estimatedDurationMinutes?: number | null;
  approvedEnrollmentCount?: number | null;
  pendingEnrollmentCount?: number | null;
  id: string;
  version: number;
  weekdays: number[];
  localTime: string;
  schedulePoints?:
    | {
        sequenceOrder: number;
        stopName: string;
        stopAddress?: string | null;
        plannedArrivalTime?: string | null;
        plannedDepartureTime?: string | null;
      }[]
    | null;
  restStopNames?: string[] | null;
  originName: string;
  destinationName: string;
  originAddress?: string | null;
  destinationAddress?: string | null;
}
export interface RecurringStopDraft {
  allowsPickup?: boolean | null;
  allowsDropoff?: boolean | null;
  stopName: string;
  stopAddress: string;
  latitude: number;
  longitude: number;
  plannedDepartureTime?: string | null;
}
export interface RecurringTripDraft {
  bookingPointPolicy?: import('@/lib/booking-point-policy').BookingPointPolicy | null;
  vehicleId: string;
  departureTime: string;
  totalSeatsOffered: number;
  costPerKm: number;
  luggageAllowed?: 'NO_LUGGAGE' | 'SMALL' | 'MEDIUM' | 'LARGE';
  isInstantBooking: boolean;
  driverNotes?: string | null;
  origin: RecurringStopDraft;
  destination: RecurringStopDraft;
  waypoints: RecurringStopDraft[];
}
export interface RecurringTemplateDraft {
  template: RecurringTemplate;
  trip: RecurringTripDraft;
}
export interface SaveRecurringVariables {
  input: {
    clientRequestId: string;
    weekdays: number[];
    trip: RecurringTripDraft & { baselineRouteId?: string };
  };
  id?: string;
  expectedVersion?: number;
}
export interface RecurringDate {
  localDate: string;
  departureTime: string;
  state: string;
  reason?: string | null;
  reasonCode?: string | null;
  tripId?: string | null;
}
export interface BatchPreview {
  template: RecurringTemplate;
  windowStart: string;
  windowEnd: string;
  dates: RecurringDate[];
}
export interface BatchResult {
  batchId: string;
  state: string;
  tripIds: string[];
  outcomes: RecurringDate[];
}
const templateFields = gql`
  fragment RecurringTemplateFields on RecurringTemplateView {
    id
    version
    weekdays
    localTime
    originName
    destinationName
    publicationMode
    nextCheckAt
  }
`;
export const SET_RECURRING_PUBLICATION_MODE = gql`
  mutation SetRecurringPublicationMode($input: RecurringPublicationModeInput!) {
    setRecurringPublicationMode(input: $input) {
      ...RecurringTemplateFields
    }
  }
  ${templateFields}
`;
export const RECURRING_TEMPLATES = gql`
  ${templateFields}
  query RecurringTemplates {
    myRecurringTripTemplates {
      approvedEnrollmentCount
      pendingEnrollmentCount
      estimatedDurationMinutes
      restStopNames
      schedulePoints {
        sequenceOrder
        stopName
        stopAddress
        plannedArrivalTime
        plannedDepartureTime
      }
      originAddress
      destinationAddress
      ...RecurringTemplateFields
    }
  }
`;
export const RECURRING_TEMPLATE_DRAFT = gql`
  ${templateFields}
  query RecurringTemplateDraft($templateId: ID!) {
    recurringTripTemplateDraft(templateId: $templateId) {
      template {
        ...RecurringTemplateFields
      }
      trip {
        vehicleId
        departureTime
        totalSeatsOffered
        costPerKm
        luggageAllowed
        bookingPointPolicy
        isInstantBooking
        driverNotes
        origin {
          stopName
          stopAddress
          latitude
          longitude
        }
        destination {
          stopName
          stopAddress
          latitude
          longitude
        }
        waypoints {
          allowsPickup
          allowsDropoff
          stopName
          stopAddress
          latitude
          longitude
          plannedDepartureTime
        }
      }
    }
  }
`;
export const SAVE_RECURRING_TEMPLATE = gql`
  ${templateFields}
  mutation SaveRecurringTemplate(
    $input: SaveRecurringTemplateInput!
    $id: ID
    $expectedVersion: Int
  ) {
    saveRecurringTripTemplate(input: $input, id: $id, expectedVersion: $expectedVersion) {
      ...RecurringTemplateFields
    }
  }
`;
export const PREVIEW_RECURRING_BATCH = gql`
  ${templateFields}
  query PreviewRecurringBatch($templateId: ID!) {
    previewRecurringBatch(templateId: $templateId) {
      template {
        ...RecurringTemplateFields
      }
      windowStart
      windowEnd
      dates {
        localDate
        departureTime
        state
        reason
        tripId
      }
    }
  }
`;
export const PUBLISH_RECURRING_BATCH = gql`
  mutation PublishRecurringBatch($input: PublishRecurringBatchInput!) {
    publishRecurringBatch(input: $input) {
      batchId
      state
      tripIds
      outcomes {
        localDate
        departureTime
        state
        reason
        reasonCode
        tripId
      }
    }
  }
`;

export const UPDATE_RECURRING_SCHEDULE = gql`
  ${templateFields}
  mutation UpdateRecurringSchedule($input: UpdateRecurringScheduleInput!) {
    updateRecurringSchedule(input: $input) {
      ...RecurringTemplateFields
    }
  }
`;
