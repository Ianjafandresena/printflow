import type { Relation } from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { Sale } from './sale.entity.js';
export declare class SaleItem {
    id: string;
    companyId: string | null;
    saleId: string;
    sale: Relation<Sale>;
    productId: string;
    product: Product;
    productName: string;
    quantity: number;
    baseQuantity: number;
    unitLabel: string;
    unitPrice: string;
    unitCost: string | null;
    subtotal: string;
}
