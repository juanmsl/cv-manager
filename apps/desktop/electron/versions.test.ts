import { expect, it } from 'vitest';
import { newer } from './versions';

it('compares by number, not as text', () => {
  expect(newer('0.10.0', '0.9.9')).toBe(true);
  expect(newer('v1.0.0', '0.9.9')).toBe(true);
  expect(newer('0.2.0', '0.2.0')).toBe(false);
  expect(newer('0.1.9', '0.2.0')).toBe(false);
});

it('accepts macOS versions without a patch number', () => {
  expect(newer('13.0', '12.7.6')).toBe(true);
  expect(newer('13.0', '13.0.0')).toBe(false);
});

it('never offers a version it cannot read', () => {
  expect(newer('', '0.2.0')).toBe(false);
  expect(newer(undefined, '0.2.0')).toBe(false);
});
