import { searchSession, invalidateTrip } from '@/lib/search-session';
it('coalesces foreground and focus, retains last successful data on failure and invalidates only affected trips', async () => {
  const read = jest.fn().mockResolvedValue(['a']);
  const s = searchSession<string[]>(read, (ids) => ids);
  await s.refresh(100);
  await s.refresh(59100);
  expect(read).toHaveBeenCalledTimes(1);
  await Promise.all([s.refresh(60100), s.refresh(60100)]);
  expect(read).toHaveBeenCalledTimes(2);
  invalidateTrip('b');
  await s.refresh(60200);
  expect(read).toHaveBeenCalledTimes(2);
  invalidateTrip('a');
  read.mockRejectedValueOnce(new Error('offline'));
  await s.refresh(60300);
  expect(s.snapshot()).toMatchObject({ data: ['a'], stale: true });
  await s.refresh(60400);
  expect(s.snapshot().stale).toBe(false);
  expect(read).toHaveBeenCalledTimes(4);
  s.dispose();
});
it('ignores responses after criteria change', async () => {
  const s = searchSession(
    async () => ['a'],
    (ids) => ids,
  );
  const done = s.refresh(0);
  s.dispose();
  await done;
  expect(s.snapshot().data).toBeUndefined();
});

it('rechecks an invalidation received while the old list is loading when focus returns', async () => {
  let resolve!: (ids: string[]) => void;
  const read = jest
    .fn()
    .mockResolvedValueOnce(['a'])
    .mockReturnValueOnce(
      new Promise<string[]>((r) => {
        resolve = r;
      }),
    )
    .mockResolvedValueOnce([]);
  const s = searchSession<string[]>(read, (ids) => ids);
  await s.refresh(0);
  const old = s.refresh(60000);
  invalidateTrip('a');
  const focus = s.refresh(60001);
  resolve(['a']);
  await Promise.all([old, focus]);
  expect(s.snapshot().data).toEqual([]);
  s.dispose();
});
