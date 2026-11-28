export function toMinorUnits(value: string): bigint {
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole) * 100n + BigInt((fraction + '00').slice(0, 2));
}

export function fromMinorUnits(value: bigint): string {
  const sign = value < 0n ? '-' : '';
  const absolute = value < 0n ? -value : value;
  return `${sign}${absolute / 100n}.${String(absolute % 100n).padStart(2, '0')}`;
}

export function calculateLineTotal(unitPrice: string, quantity: number): string {
  return fromMinorUnits(toMinorUnits(unitPrice) * BigInt(quantity));
}

export function sumMoney(values: string[]): string {
  return fromMinorUnits(values.reduce((sum, value) => sum + toMinorUnits(value), 0n));
}

export function calculateWeightedAverageCost(
  currentQuantity: number,
  currentAverageCost: string,
  incomingQuantity: number,
  incomingUnitCost: string,
): string {
  const totalQuantity = currentQuantity + incomingQuantity;
  const totalCost =
    toMinorUnits(currentAverageCost) * BigInt(currentQuantity) +
    toMinorUnits(incomingUnitCost) * BigInt(incomingQuantity);
  return fromMinorUnits(
    (totalCost + BigInt(totalQuantity) / 2n) / BigInt(totalQuantity),
  );
}
