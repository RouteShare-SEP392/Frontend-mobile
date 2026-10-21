import { appendPage } from '@/lib/booking-pagination';

describe('cursor pagination', () => {
  it('keeps earlier rows while deduplicating an overlapping next page', () => {
    expect(
      appendPage(
        { items: [{ id: 'a' }, { id: 'b' }], hasNextPage: true, endCursor: 'c1' },
        { items: [{ id: 'b' }, { id: 'c' }], hasNextPage: false, endCursor: 'c2' },
      ),
    ).toEqual({
      items: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
      hasNextPage: false,
      endCursor: 'c2',
    });
  });
});
