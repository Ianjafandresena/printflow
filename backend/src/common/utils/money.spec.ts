import { describe, expect, it } from 'vitest';
import { calculateWeightedAverageCost } from './money.js';

describe('calculateWeightedAverageCost', () => {
  it('weights the existing inventory and incoming receipt cost', () => {
    expect(calculateWeightedAverageCost(10, '2.00', 5, '3.00')).toBe('2.33');
  });

  it('uses the receipt cost when there is no existing inventory', () => {
    expect(calculateWeightedAverageCost(0, '0.00', 4, '1.25')).toBe('1.25');
  });

  it('rounds a half-cent result to the nearest cent', () => {
    expect(calculateWeightedAverageCost(1, '1.01', 1, '1.02')).toBe('1.02');
  });
});
