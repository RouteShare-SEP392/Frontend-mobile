const LUGGAGE_LABELS: Record<string, string> = {
  NO_LUGGAGE: 'Không hành lý',
  SMALL: 'Balo nhỏ',
  MEDIUM: 'Vali vừa',
  LARGE: 'Vali lớn',
};

/** Maps a backend `LuggageCapacity` enum value to its Vietnamese display label. */
export function luggageAllowedLabel(value?: string | null): string | undefined {
  if (!value) return undefined;
  return LUGGAGE_LABELS[value] ?? undefined;
}
