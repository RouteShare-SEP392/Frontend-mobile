import { toStorageSubmitKey } from '@/utils/storage-key';

describe('toStorageSubmitKey', () => {
  it('passes through blob keys', () => {
    const key = 'uploads/user-1/avatar/abc-photo.jpg';
    expect(toStorageSubmitKey(key)).toBe(key);
  });

  it('extracts key from Azure read SAS URL', () => {
    const key = 'uploads/user-1/identity_card/id.jpg';
    const url = `https://sep490.blob.core.windows.net/avatars/${key}?sv=2021&sig=abc`;
    expect(toStorageSubmitKey(url)).toBe(key);
  });

  it('extracts key from dev mock storage URL', () => {
    const key = 'uploads/user-1/vehicle_photo/car.jpg';
    const url = `https://mock-storage.routeshare.vn/routeshare-dev/${key}`;
    expect(toStorageSubmitKey(url)).toBe(key);
  });

  it('returns undefined for empty values', () => {
    expect(toStorageSubmitKey('')).toBeUndefined();
    expect(toStorageSubmitKey(null)).toBeUndefined();
  });
});
