export const PRODUCT_UNITS = [
  'PCE',
  'CL',
  'ML',
  'L',
  'G',
  'KG',
  'CM',
  'M',
] as const;

export type ProductUnit = (typeof PRODUCT_UNITS)[number];

export const PRODUCT_UNIT_LABELS: Record<ProductUnit, string> = {
  PCE: 'pce',
  CL: 'cl',
  ML: 'ml',
  L: 'l',
  G: 'g',
  KG: 'kg',
  CM: 'cm',
  M: 'm',
};
