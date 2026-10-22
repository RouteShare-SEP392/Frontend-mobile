export interface RequestKey {
  signature: string;
  id: string;
}

export function requestKeyForDraft(
  previous: RequestKey | null,
  signature: string,
  makeId: () => string,
): RequestKey {
  return previous?.signature === signature ? previous : { signature, id: makeId() };
}
