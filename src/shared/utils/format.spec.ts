import { describe, it, expect } from 'vitest';

import { capitalize, formatDate, formatDateTimeInZone, formatMoney, truncate } from './format';

describe('formatDate', () => {
  it('formats a date object', () => {
    const date = new Date('2024-01-15T00:00:00Z');
    const result = formatDate(date, 'en-US');
    expect(result).toContain('2024');
    expect(result).toContain('Jan');
  });

  it('formats a date string', () => {
    const result = formatDate('2024-06-01', 'en-US');
    expect(result).toContain('2024');
  });
});

describe('truncate', () => {
  it('truncates long strings', () => {
    const result = truncate('Hello World', 5);
    expect(result).toBe('Hello...');
  });

  it('returns original if within limit', () => {
    const result = truncate('Hi', 10);
    expect(result).toBe('Hi');
  });
});

describe('capitalize', () => {
  it('capitalizes first letter', () => {
    expect(capitalize('hello')).toBe('Hello');
  });

  it('lowercases rest', () => {
    expect(capitalize('HELLO')).toBe('Hello');
  });

  it('handles empty string', () => {
    expect(capitalize('')).toBe('');
  });
});

describe('formatMoney', () => {
  it('turns Dodo minor units into money in Georgian format', () => {
    expect(formatMoney(2900, 'GEL')).toBe('29,00 ₾'); // Intl keeps the sign on the same line
    expect(formatMoney(1050, 'USD', 'en-US')).toBe('$10.50');
  });

  it('falls back to plain text for an unknown currency code', () => {
    expect(formatMoney(2900, 'NOPE!')).toBe('29.00 NOPE!');
  });
});

describe('formatDateTimeInZone', () => {
  it('prints the time in the given zone, whatever the machine zone', () => {
    // 10:00 UTC = 14:00 in Tbilisi (UTC+4).
    expect(formatDateTimeInZone('2026-12-20T10:00:00Z', 'Asia/Tbilisi', 'en-GB')).toContain('14:00');
    expect(formatDateTimeInZone('2026-12-20T10:00:00Z', 'UTC', 'en-GB')).toContain('10:00');
  });
});
