import { gql } from '@apollo/client';
export interface EarlyDropoffQuote {
  id: string;
  bookingId: string;
  revision: string;
  tripLegId: string;
  fraction: string;
  totalAmount: string;
  remainingObligationAmount: string;
  passengerAccepted: boolean;
  latitude?: number | null;
  longitude?: number | null;
}
export const EARLY_DROPOFF_QUOTE = gql`
  query EarlyDropoffQuote($bookingId: ID!) {
    earlyDropoffQuote(bookingId: $bookingId) {
      id
      bookingId
      revision
      tripLegId
      fraction
      totalAmount
      remainingObligationAmount
      passengerAccepted
      latitude
      longitude
    }
  }
`;
