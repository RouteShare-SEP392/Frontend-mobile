import * as SecureStore from 'expo-secure-store';

type Store = Pick<typeof SecureStore, 'getItemAsync' | 'setItemAsync'>;
export function pendingRequests(storage: Store) {
  let tail = Promise.resolve();
  const key = (owner: string) => {
    if (!owner) throw Error('Thiếu tài khoản');
    return 'pending.booking.' + owner;
  };
  async function read(owner: string): Promise<string[]> {
    const raw = await storage.getItemAsync(key(owner));
    if (raw === null) return [];
    const ids = JSON.parse(raw);
    if (!Array.isArray(ids) || ids.some((id) => typeof id !== 'string' || !id))
      throw Error('Dữ liệu yêu cầu không hợp lệ');
    return ids;
  }
  function update(owner: string, id: string, add: boolean) {
    const work = tail.then(async () => {
      const ids = new Set(await read(owner));
      if (add) ids.add(id);
      else ids.delete(id);
      await storage.setItemAsync(key(owner), JSON.stringify([...ids]));
    });
    tail = work.catch(() => undefined);
    return work;
  }
  return {
    list: async (owner: string) => {
      await tail;
      return read(owner);
    },
    add: (owner: string, id: string) => update(owner, id, true),
    remove: (owner: string, id: string) => update(owner, id, false),
    async lookup(
      id: string,
      query: (id: string) => Promise<string | null>,
      current: () => boolean,
    ) {
      const result = await query(id);
      return current() ? result : undefined;
    },
  };
}
export const requests = pendingRequests(SecureStore);
