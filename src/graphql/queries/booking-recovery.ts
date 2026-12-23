import { gql } from '@apollo/client';
export const RECOVER_BOOKING = gql`
  query MyBookingIdByRequest($clientRequestId: ID!) {
    myBookingIdByRequest(clientRequestId: $clientRequestId)
  }
`;
