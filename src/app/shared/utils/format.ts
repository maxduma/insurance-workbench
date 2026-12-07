/**
 * Compact currency used by the mockups: $2.3M, $875K, $28.4M, $950.
 * Trailing ".0" is dropped ($12M, not $12.0M).
 */
export function formatCompactCurrency(value: number | null | undefined, currency = '$'): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  const units: [number, string][] = [
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
  ];
  for (const [size, suffix] of units) {
    if (abs >= size) {
      const scaled = abs / size;
      const digits = scaled >= 100 ? 0 : 1;
      return `${sign}${currency}${trimZero(scaled.toFixed(digits))}${suffix}`;
    }
  }
  return `${sign}${currency}${Math.round(abs)}`;
}

function trimZero(value: string): string {
  return value.endsWith('.0') ? value.slice(0, -2) : value;
}

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
