export interface InboxItem {
  id: string;
  bookingId: string | null;
  notificationType?: string | null;
  tripId: string | null;
  recurringManagementId?: string | null;
  supportCaseId?: string | null;
  recurringTemplateId?: string | null;
  recurringEnrollmentId?: string | null;
  title: string;
  body: string;
  createdAt: string;
  expiresAt?: string | null;
  readAt: string | null;
}
export interface InboxPage {
  items: InboxItem[];
  hasNextPage: boolean;
  endCursor: string | null;
}
