import type { RecurringDate } from '@/graphql/recurring/recurring-trips';
export function recurringSelection(
  rows: Pick<RecurringDate, 'localDate' | 'state'>[],
  dates: readonly string[],
): string[] {
  const allowed = new Set(
    rows.filter((row) => row.state === 'ELIGIBLE').map((row) => row.localDate),
  );
  return [...new Set(dates)].filter((date) => allowed.has(date)).sort();
}
export interface RecurringOperation {
  fingerprint: string;
  key: string;
}
export function recurringRequest(
  previous: RecurringOperation | null,
  templateId: string,
  version: number,
  dates: readonly string[],
  newKey: () => string,
): RecurringOperation {
  const fingerprint = JSON.stringify([templateId, version, [...dates].sort()]);
  return previous?.fingerprint === fingerprint ? previous : { fingerprint, key: newKey() };
}
