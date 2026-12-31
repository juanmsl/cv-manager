import { describe, expect, it } from 'vitest';
import { formatDate, parseDate, toISO, weekdayNames } from './dates';
import { period } from './sample';

describe('parseDate', () => {
  it('reads each precision', () => {
    expect(parseDate('2021')).toEqual({ y: 2021 });
    expect(parseDate(' 2021-03 ')).toEqual({ y: 2021, m: 3 });
    expect(parseDate('2024-02-29')).toEqual({ y: 2024, m: 2, d: 29 });
  });

  it.each(['', null, undefined, '2021-13', '2021-00', '2023-02-29', 'March 2021'])('rejects %s', (value) => {
    expect(parseDate(value)).toBeNull();
  });
});

describe('toISO', () => {
  it('cuts to the requested precision and never invents one', () => {
    expect(toISO({ y: 2021, m: 3, d: 5 })).toBe('2021-03-05');
    expect(toISO({ y: 2021, m: 3, d: 5 }, 'month')).toBe('2021-03');
    expect(toISO({ y: 2021 }, 'day')).toBe('2021');
  });
});

describe('formatDate', () => {
  it('formats in the CV language', () => {
    expect(formatDate('2021-03', 'es', 'long')).toBe('marzo de 2021');
    expect(formatDate('2021-03', 'en', 'long')).toBe('March 2021');
    expect(formatDate('2021-03', 'pt', 'long')).toBe('março de 2021');
    expect(formatDate('2021-03-15', 'es', 'numeric')).toBe('15/03/2021');
  });

  it('shows what there is: only the year, or old free text', () => {
    expect(formatDate('2021', 'es', 'long')).toBe('2021');
    expect(formatDate('2021-03-15', 'es', 'year')).toBe('2021');
    expect(formatDate(' Verano 2019 ', 'es')).toBe('Verano 2019');
  });
});

it('weekdays start on the requested day', () => {
  expect(weekdayNames('en', 0)[0]).toBe('S');
  expect(weekdayNames('en', 1)[0]).toBe('M');
});

describe('period', () => {
  const format = { lang: 'en', style: 'year' } as const;
  it('joins, collapses equal dates and handles the current job', () => {
    expect(period('2019', '2021', false, 'present', format)).toBe('2019 — 2021');
    expect(period('2021-01', '2021-09', false, 'present', format)).toBe('2021');
    expect(period('2021', '2022', true, 'present', format)).toBe('2021 — present');
    expect(period('', '')).toBe('');
  });
});
