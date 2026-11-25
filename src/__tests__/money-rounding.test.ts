import { formatVnd, formatVndRate, roundVnd } from '@/lib/cost-estimate';
import { moneyLabel } from '@/lib/fare-breakdown';

describe('money is shown rounded to the nearest 100 đ', () => {
  it('rounds the example from the spec: 15.748,78 → 15.700 đ', () => {
    expect(roundVnd(15748.78)).toBe(15700);
    expect(formatVnd(15748.78)).toBe('15.700 đ');
    expect(moneyLabel('15748.78')).toBe('15.748,78 đ');
  });

  it('rounds half up and leaves whole hundreds unchanged', () => {
    expect(formatVnd(15750)).toBe('15.800 đ');
    expect(formatVnd(15749.99)).toBe('15.700 đ');
    expect(formatVnd(20000)).toBe('20.000 đ');
    expect(formatVnd(0)).toBe('0 đ');
    expect(formatVnd(30)).toBe('0 đ');
    expect(moneyLabel('-50.00', true)).toBe('-50 đ');
  });

  it('keeps unit prices such as đ/km exact', () => {
    expect(formatVndRate(3250)).toBe('3.250 đ');
    expect(formatVndRate(1234.4)).toBe('1.234 đ');
  });
});
