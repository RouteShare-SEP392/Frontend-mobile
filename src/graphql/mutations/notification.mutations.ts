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

export const SEND_TEST_NOTIFICATION = gql`
  mutation SendTestNotification($title: String, $body: String) {
    sendTestNotification(title: $title, body: $body)
  }
`;
