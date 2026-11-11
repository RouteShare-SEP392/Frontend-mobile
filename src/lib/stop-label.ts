/** Address after the place name, so generic map names like "Chợ" stay distinguishable. */
export function stopArea(stop?: { stopName?: string; stopAddress?: string }): string | null {
  const name = stop?.stopName?.trim();
  const address = stop?.stopAddress?.trim();
  if (!name || !address) return null;
  const rest = address.startsWith(name)
    ? address.slice(name.length).replace(/^[,\s]+/, '')
    : address;
  return rest && rest !== name ? rest : null;
}
