const CITY_SUFFIX = /,\s*(?:(?:thành phố|tp\.?)\s*)?(?:hồ chí minh|hcm|hcmc)\s*$/iu;

export function withoutRepeatedCity(label: string): string {
  const address = label.replace(CITY_SUFFIX, '');
  return /(?:^|\s)(?:hồ chí minh|hcm|hcmc)(?=,|\s|$)/iu.test(address) ? address : label;
}

export function pickupWithoutSharedCity(pickup: string, dropoff?: string | null): string {
  const label = withoutRepeatedCity(pickup);
  return dropoff && CITY_SUFFIX.test(dropoff) ? label.replace(CITY_SUFFIX, '') : label;
}

function localityKey(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/^((thanh pho|tinh)\s+|tp[.\s]+)/, '')
    .replace(/[.\s]/g, '')
    .replace(/^hcmc?$/, 'hochiminh');
}

export function itineraryLabels(labels: string[]) {
  const rows = labels.map((original) => {
    const label = original
      .split(',')
      .map((part) => part.trim())
      .filter((part, i, parts) => part && part.toLowerCase() !== parts[i - 1]?.toLowerCase())
      .join(', ')
      .replace(/,\s*(việt nam|vietnam)$/iu, '');
    const split = label.lastIndexOf(',');
    const name = label.slice(0, split).trim();
    if (split <= 0 || !name) return { label };
    const suffix = label.slice(split + 1).trim();
    const key = localityKey(suffix);
    const isCity =
      /^(thành phố |tp[. ]|tỉnh )/iu.test(suffix) ||
      ['hochiminh', 'hanoi', 'danang', 'haiphong', 'cantho', 'hue'].includes(key);
    if (!isCity) return { label };
    return { label, name, key };
  });
  const cities = rows.flatMap((row) => (row.key ? [row.key] : []));
  const shared = cities.length > 1 && new Set(cities).size === 1;
  return rows.map(({ label, name, key }) => {
    if (!name || !key) return label;
    const repeated = name
      .split(',')
      .some(
        (part) =>
          localityKey(part.trim()).endsWith(key) ||
          (key === 'hochiminh' && /(?:^|\s)(?:tp\.?\s*)?hcmc?$/iu.test(part.trim())),
      );
    return shared || repeated ? name : label;
  });
}
