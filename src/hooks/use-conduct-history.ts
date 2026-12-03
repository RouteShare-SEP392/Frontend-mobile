import { gql, type TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';

export type ConductRole = 'PASSENGER' | 'DRIVER';
interface Decision {
  id: string;
  title: string;
  code: string;
  topicLabel: string | null;
  delta: number;
  reason: string;
  createdAt: string;
  occurredAt: string | null;
  tripId: string;
  bookingId: string | null;
  reversedBy: string | null;
}
const HISTORY: TypedDocumentNode<
  { myConductHistory: { balance: number; items: Decision[]; hasMore: boolean } },
  { role: ConductRole; page: number }
> = gql`
  query MyConductHistory($role: ConductAccountRole!, $page: Int!) {
    myConductHistory(role: $role, page: $page) {
      balance
      hasMore
      items {
        id
        title
        code
        topicLabel
        delta
        reason
        createdAt
        occurredAt
        tripId
        bookingId
        reversedBy
      }
    }
  }
`;

export function useConductHistory(role: ConductRole, page: number) {
  return useQuery(HISTORY, { variables: { role, page }, fetchPolicy: 'no-cache' });
}
