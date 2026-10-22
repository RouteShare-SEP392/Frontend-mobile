import { CombinedGraphQLErrors } from '@apollo/client/errors';

/** Only known sign-in rejections belong on the form without system-error logging. */
export function getSignInRejectionMessage(error: unknown): string | null {
  if (!CombinedGraphQLErrors.is(error) || !error.errors.length) return null;
  const expected = error.errors.every(
    ({ path, extensions }) =>
      path?.[0] === 'signIn' &&
      (extensions?.code === 'BAD_REQUEST' || extensions?.code === 'UNAUTHENTICATED'),
  );
  return expected ? error.errors[0].message : null;
}
