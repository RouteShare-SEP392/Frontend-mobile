const CITY_SUFFIX = /,\s*(?:(?:thành phố|tp\.?)\s*)?(?:hồ chí minh|hcm|hcmc)\s*$/iu;

export function withoutRepeatedCity(label: string): string {
  const address = label.replace(CITY_SUFFIX, '');
  return /(?:^|\s)(?:hồ chí minh|hcm|hcmc)(?=,|\s|$)/iu.test(address) ? address : label;
}

export function pickupWithoutSharedCity(pickup: string, dropoff?: string | null): string {
  const label = withoutRepeatedCity(pickup);
  return dropoff && CITY_SUFFIX.test(dropoff) ? label.replace(CITY_SUFFIX, '') : label;
}
