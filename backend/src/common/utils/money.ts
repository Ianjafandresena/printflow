export function toMinorUnits(value: string): bigint {
  const sign = value.startsWith('-') ? -1n : 1n;
  const absolute = sign < 0n ? value.slice(1) : value;
  const [whole, fraction = ''] = absolute.split('.');
  return sign * (BigInt(whole) * 100n + BigInt((fraction + '00').slice(0, 2)));
}

export function fromMinorUnits(value: bigint): string {
  const sign = value < 0n ? '-' : '';
  const absolute = value < 0n ? -value : value;
  return `${sign}${absolute / 100n}.${String(absolute % 100n).padStart(2, '0')}`;
}

export function calculateLineTotal(unitPrice: string, quantity: number): string {
  const milliQuantity = BigInt(Math.round(quantity * 1000));
  const total = toMinorUnits(unitPrice) * milliQuantity;
  return fromMinorUnits((total + 500n) / 1000n);
}

export function sumMoney(values: string[]): string {
  return fromMinorUnits(values.reduce((sum, value) => sum + toMinorUnits(value), 0n));
}

export function roundQuantity(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export function calculateUnitCost(totalCost: string, quantity: number): string {
  const milliQuantity = BigInt(Math.round(quantity * 1000));
  if (milliQuantity <= 0n) return '0.00';
  const total = toMinorUnits(totalCost) * 1000n;
  return fromMinorUnits((total + milliQuantity / 2n) / milliQuantity);
}

export function calculateWeightedAverageCost(
  currentQuantity: number,
  currentAverageCost: string,
  incomingQuantity: number,
  incomingUnitCost: string,
): string {
  const currentMilliQuantity = BigInt(Math.round(currentQuantity * 1000));
  const incomingMilliQuantity = BigInt(Math.round(incomingQuantity * 1000));
  const totalMilliQuantity = currentMilliQuantity + incomingMilliQuantity;
  if (totalMilliQuantity <= 0n) return '0.00';
  const totalCost =
    toMinorUnits(currentAverageCost) * currentMilliQuantity +
    toMinorUnits(incomingUnitCost) * incomingMilliQuantity;
  return fromMinorUnits(
    (totalCost + totalMilliQuantity / 2n) / totalMilliQuantity,
  );
}
