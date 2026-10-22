import { requestKeyForDraft } from '@/lib/booking-request-key';

describe('booking request retry key', () => {
  it('reuses the same UUID for retrying an unchanged request', () => {
    const next = jest.fn(() => 'uuid-new');
    expect(requestKeyForDraft({ signature: 'A-C:1', id: 'uuid-old' }, 'A-C:1', next)).toEqual({
      signature: 'A-C:1',
      id: 'uuid-old',
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('creates a new UUID after a point or seat change', () => {
    expect(
      requestKeyForDraft({ signature: 'A-C:1', id: 'uuid-old' }, 'A-C:2', () => 'uuid-new'),
    ).toEqual({ signature: 'A-C:2', id: 'uuid-new' });
  });
});
