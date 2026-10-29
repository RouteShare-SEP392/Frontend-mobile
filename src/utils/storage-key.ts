/**
 * Backend persists blob keys (`uploads/{userId}/{purpose}/…`).
 * UI may hold read SAS URLs — normalize to a key before GraphQL mutations.
 */
export function toStorageSubmitKey(value: string | null | undefined): string | undefined {
  if (value == null) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('uploads/')) return trimmed;

  try {
    const url = new URL(trimmed);
    const path = decodeURIComponent(url.pathname.replace(/^\//, ''));
    const uploadsIdx = path.indexOf('uploads/');
    if (uploadsIdx >= 0) return path.slice(uploadsIdx);
  } catch {
    // local file:// or invalid — pass through for backend error message
  }

  return trimmed;
}
