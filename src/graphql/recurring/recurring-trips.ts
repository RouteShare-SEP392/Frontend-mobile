import { gql } from '@apollo/client';
export interface RecurringTemplate {
  id: string;
  version: number;
  weekdays: number[];
  localTime: string;
  originName: string;
  destinationName: string;
}
export interface RecurringDate {
  localDate: string;
  departureTime: string;
  state: string;
  reason?: string | null;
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
  }
`;
export const RECURRING_TEMPLATES = gql`
  ${templateFields}
  query RecurringTemplates {
    myRecurringTripTemplates {
      ...RecurringTemplateFields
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
