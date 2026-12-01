import type { Relation } from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { StockOperation } from './stock-operation.entity.js';
export declare class StockOperationLine {
    id: string;
    companyId: string | null;
    operationId: string;
    operation: Relation<StockOperation>;
    productId: string;
    product: Relation<Product>;
    quantity: number;
}
