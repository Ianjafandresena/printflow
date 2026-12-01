export declare function toMinorUnits(value: string): bigint;
export declare function fromMinorUnits(value: bigint): string;
export declare function calculateLineTotal(unitPrice: string, quantity: number): string;
export declare function sumMoney(values: string[]): string;
export declare function roundQuantity(value: number): number;
export declare function calculateUnitCost(totalCost: string, quantity: number): string;
export declare function calculateWeightedAverageCost(currentQuantity: number, currentAverageCost: string, incomingQuantity: number, incomingUnitCost: string): string;
