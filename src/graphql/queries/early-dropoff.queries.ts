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
  walletDriverCreditVnd?: string | null;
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
      walletDriverCreditVnd
      latitude
      longitude
    }
  }
`;
