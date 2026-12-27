import { CombinedGraphQLErrors } from '@apollo/client/errors';

/** Screens a locked account may open: the lock notice, withdrawal, support and notifications. */
const LOCKED_ACCOUNT_SCREENS = [
  'account-locked',
  'wallet-detail',
  'support-cases',
  'notifications',
];

export function canOpenWhileLocked(screen: string | undefined): boolean {
  return screen !== undefined && LOCKED_ACCOUNT_SCREENS.includes(screen);
}

export function isAccountLockedError(error: unknown): boolean {
  return (
    CombinedGraphQLErrors.is(error) &&
    error.errors.some(({ extensions }) => extensions?.code === 'ACCOUNT_LOCKED')
  );
}

const listeners = new Set<() => void>();

/** The server refused a request because an admin locked the account while the app was open. */
export function reportAccountLocked() {
  listeners.forEach((listener) => listener());
}

export function subscribeAccountLocked(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
