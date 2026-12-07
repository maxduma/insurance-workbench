import { CompactCurrencyPipe } from '../pipes/compact-currency-pipe';
import { formatCompactCurrency, initialsOf } from './format';

describe('formatCompactCurrency', () => {
  it.each([
    [2_300_000, '$2.3M'],
    [875_000, '$875K'],
    [12_000_000, '$12M'],
    [28_400_000, '$28.4M'],
    [123_000_000, '$123M'],
    [950, '$950'],
    [-1_500, '-$1.5K'],
  ])('formats %d as %s', (value, expected) => {
    expect(formatCompactCurrency(value)).toBe(expected);
  });

  it('renders a dash for missing values', () => {
    expect(formatCompactCurrency(null)).toBe('—');
    expect(formatCompactCurrency(undefined)).toBe('—');
    expect(formatCompactCurrency(Number.NaN)).toBe('—');
  });

  it('is exposed through the compactCurrency pipe', () => {
    expect(new CompactCurrencyPipe().transform(1_700_000)).toBe('$1.7M');
  });
});

describe('initialsOf', () => {
  it('uses the first letters of the first two words', () => {
    expect(initialsOf('Sam Masters')).toBe('SM');
    expect(initialsOf('patrick de venport')).toBe('PD');
    expect(initialsOf('  Me ')).toBe('M');
  });
});
