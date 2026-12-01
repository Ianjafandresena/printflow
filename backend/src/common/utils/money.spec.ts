import { describe, expect, it } from 'vitest';
import {
  calculateLineTotal,
  calculateUnitCost,
  calculateWeightedAverageCost,
  toMinorUnits,
} from './money.js';

describe('quantity-based money calculations', () => {
  it('converts negative monetary values without reversing the fractional sign', () => {
    expect(toMinorUnits('-10.50')).toBe(-1050n);
  });

  it('calculates totals for fractional quantities', () => {
    expect(calculateLineTotal('10.00', 0.125)).toBe('1.25');
  });

  it('normalizes a package total to its base-unit cost', () => {
    expect(calculateUnitCost('120.00', 12)).toBe('10.00');
  });

  it('weights fractional incoming inventory quantities', () => {
    expect(calculateWeightedAverageCost(0.5, '2.00', 1.5, '4.00')).toBe('3.50');
  });
});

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
