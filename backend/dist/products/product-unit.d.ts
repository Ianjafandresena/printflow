export declare const PRODUCT_UNITS: readonly ["PCE", "CL", "ML", "L", "G", "KG", "CM", "M"];
export type ProductUnit = (typeof PRODUCT_UNITS)[number];
export declare const PRODUCT_UNIT_LABELS: Record<ProductUnit, string>;
