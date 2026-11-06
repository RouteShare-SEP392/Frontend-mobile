export interface InboxItem {
  id: string;
  bookingId: string | null;
  tripId: string | null;
  title: string;
  body: string;
  createdAt: string;
  readAt: string | null;
}
export interface InboxPage {
  items: InboxItem[];
  hasNextPage: boolean;
  endCursor: string | null;
}
