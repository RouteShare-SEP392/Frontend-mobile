import { gql } from '@apollo/client';

export const REGISTER_PUSH_TOKEN = gql`
  mutation RegisterPushToken($token: String!, $deviceType: String) {
    registerPushToken(token: $token, deviceType: $deviceType)
  }
`;

export const UNREGISTER_PUSH_TOKEN = gql`
  mutation UnregisterPushToken($token: String!) {
    unregisterPushToken(token: $token)
  }
`;
