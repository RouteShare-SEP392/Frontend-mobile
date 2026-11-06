import { gql } from '@apollo/client';

export const USER_FRAGMENT = gql`
  fragment UserFields on User {
    id
    phone
    email
    fullName
    avatarUrl
    bio
    gender
    dateOfBirth
    role
    status
    ratingAsDriver
    reviewCountAsDriver
    ratingAsPassenger
    reviewCountAsPassenger
    totalRidesAsDriver
    totalRidesAsPassenger
    isPhoneVerified
    isIdentityVerified
    isDriverApproved
    createdAt
    updatedAt
  }
`;

export const REQUEST_REGISTER_OTP = gql`
  mutation RequestRegisterOtp($email: String!, $phone: String) {
    requestRegisterOtp(email: $email, phone: $phone) {
      success
      message
      cooldownSeconds
    }
  }
`;

export const SIGN_UP = gql`
  ${USER_FRAGMENT}
  mutation SignUp($input: SignUpInput!) {
    signUp(input: $input) {
      accessToken
      user {
        ...UserFields
      }
    }
  }
`;

export const SIGN_IN = gql`
  ${USER_FRAGMENT}
  mutation SignIn($input: SignInInput!) {
    signIn(input: $input) {
      accessToken
      user {
        ...UserFields
      }
    }
  }
`;

export const LOGIN_WITH_GOOGLE = gql`
  ${USER_FRAGMENT}
  mutation LoginWithGoogle($idToken: String!) {
    loginWithGoogle(idToken: $idToken) {
      accessToken
      requiresOnboarding
      tempToken
      suggestedName
      suggestedEmail
      suggestedAvatarUrl
      user {
        ...UserFields
      }
    }
  }
`;

export const REQUEST_GOOGLE_ONBOARDING_OTP = gql`
  mutation RequestGoogleOnboardingOtp($phone: String!, $email: String!) {
    requestGoogleOnboardingOtp(phone: $phone, email: $email) {
      success
      message
      cooldownSeconds
    }
  }
`;

export const COMPLETE_GOOGLE_ONBOARDING = gql`
  ${USER_FRAGMENT}
  mutation CompleteGoogleOnboarding($input: CompleteGoogleOnboardingInput!) {
    completeGoogleOnboarding(input: $input) {
      accessToken
      user {
        ...UserFields
      }
    }
  }
`;

export const REQUEST_FORGOT_PASSWORD_OTP = gql`
  mutation RequestForgotPasswordOtp($email: String!) {
    requestForgotPasswordOtp(email: $email) {
      success
      message
      cooldownSeconds
    }
  }
`;

export const VERIFY_FORGOT_PASSWORD_OTP = gql`
  mutation VerifyForgotPasswordOtp($email: String!, $otp: String!) {
    verifyForgotPasswordOtp(email: $email, otp: $otp) {
      success
      resetToken
      message
    }
  }
`;

export const RESET_PASSWORD = gql`
  mutation ResetPassword($input: ResetPasswordInput!) {
    resetPassword(input: $input) {
      success
      message
    }
  }
`;

export const ME_QUERY = gql`
  ${USER_FRAGMENT}
  query Me {
    me {
      ...UserFields
    }
  }
`;

export const REQUEST_PHONE_VERIFICATION_OTP = gql`
  mutation RequestPhoneVerificationOtp($phone: String!) {
    requestPhoneVerificationOtp(phone: $phone) {
      success
      message
      cooldownSeconds
    }
  }
`;

export const VERIFY_PHONE = gql`
  ${USER_FRAGMENT}
  mutation VerifyPhone($phone: String!, $otp: String!) {
    verifyPhone(phone: $phone, otp: $otp) {
      ...UserFields
    }
  }
`;
