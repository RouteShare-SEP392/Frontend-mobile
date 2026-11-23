import { ApolloLink } from '@apollo/client';
import { Observable } from 'rxjs';

/** Cancel old-session operations before clearing the shared Apollo store. */
export function createSessionBoundary() {
  let revision = 0;
  let changing = false;
  const pending = new Set<() => void>();
  const error = () => new Error('Phiên đăng nhập đã thay đổi. Vui lòng thử lại.');
  const link = new ApolloLink(
    (operation, forward) =>
      new Observable((observer) => {
        if (changing) {
          observer.error(error());
          return;
        }
        const cancel = () => observer.error(error());
        pending.add(cancel);
        const subscription = forward(operation).subscribe({
          next: (value) => observer.next(value),
          error: (cause: unknown) => observer.error(cause),
          complete: () => observer.complete(),
        });
        return () => {
          pending.delete(cancel);
          subscription.unsubscribe();
        };
      }),
  );
  return {
    link,
    begin() {
      changing = true;
      const current = ++revision;
      for (const cancel of [...pending]) cancel();
      return current;
    },
    finish(current: number) {
      if (current === revision) changing = false;
    },
  };
}

export const sessionBoundary = createSessionBoundary();
