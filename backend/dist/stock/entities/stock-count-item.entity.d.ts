import type { Relation } from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { StockCount } from './stock-count.entity.js';
export declare class StockCountItem {
    id: string;
    companyId: string | null;
    countId: string;
    count: Relation<StockCount>;
    productId: string;
    product: Relation<Product>;
    expectedQuantity: number;
    countedQuantity: number | null;
    quantityChange: number | null;
}
