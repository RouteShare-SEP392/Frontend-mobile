import { stopArea } from '@/lib/stop-label';

describe('stopArea', () => {
  it('shows the area after a generic place name', () => {
    expect(stopArea({ stopName: 'chợ', stopAddress: 'chợ, Bến Thành, Hồ Chí Minh' })).toBe(
      'Bến Thành, Hồ Chí Minh',
    );
  });

  it('shows the whole address when it does not start with the name', () => {
    expect(stopArea({ stopName: 'Nhà văn hóa', stopAddress: '12 Lê Lợi, Quận 1' })).toBe(
      '12 Lê Lợi, Quận 1',
    );
  });

  it.each([
    [{ stopName: 'Chợ', stopAddress: 'Chợ' }],
    [{ stopName: 'Chợ', stopAddress: '' }],
    [{ stopName: '', stopAddress: 'Chợ, Bàn Cờ' }],
    [undefined],
  ])('returns nothing when there is no extra area: %j', (stop) => {
    expect(stopArea(stop)).toBeNull();
  });
});
