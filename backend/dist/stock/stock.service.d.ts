import { DataSource } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { Product } from '../products/entities/product.entity.js';
import { StockMovement, type StockMovementType } from '../products/entities/stock-movement.entity.js';
import { StockCount } from './entities/stock-count.entity.js';
import { StockLocation } from './entities/stock-location.entity.js';
import { StockOperation } from './entities/stock-operation.entity.js';
import { CreateStockCountDto, CreateStockEntryDto, CreateStockExitDto, CreateStockLocationDto, CreateStockTransferDto, ReverseStockExitDto, StockCountLineDto } from './dto/stock-operation.dto.js';
type StockActor = AuthenticatedUser;
type StockCompany = CompanyRequestContext | undefined;
type StockState = 'available' | 'low' | 'out' | 'alerts';
type RawRow = Record<string, unknown>;
interface PageQuery {
    page?: number | string;
    pageSize?: number | string;
}
export declare class StockService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    findLocations(actor: StockActor, company?: StockCompany): Promise<StockLocation[]>;
    createLocation(input: CreateStockLocationDto, actor: StockActor, company?: StockCompany): Promise<StockLocation>;
    getState(query: PageQuery & {
        locationId?: string;
        search?: string;
        category?: string;
        status?: StockState;
        sort?: string;
        direction?: string;
    }, actor: StockActor, company?: StockCompany, requiredPermission?: string): Promise<{
        items: RawRow[];
        total: number;
        page: number;
        pageSize: number;
    }>;
    getAlerts(query: PageQuery & {
        locationId?: string;
        search?: string;
    }, actor: StockActor, company?: StockCompany): Promise<{
        items: RawRow[];
        total: number;
        page: number;
        pageSize: number;
    }>;
    getMovements(query: PageQuery & {
        from?: string;
        to?: string;
        productId?: string;
        type?: string;
        locationId?: string;
        userId?: string;
        origin?: string;
        search?: string;
    }, actor: StockActor, company?: StockCompany): Promise<{
        items: StockMovement[];
        total: number;
        page: number;
        pageSize: number;
    }>;
    getMovement(id: string, actor: StockActor, company?: StockCompany): Promise<StockMovement>;
    getMovementUsers(actor: StockActor, company?: StockCompany): Promise<{
        id: string;
        firstName: string;
        lastName: string;
    }[]>;
    getDashboard(query: {
        from?: string;
        to?: string;
        locationId?: string;
    }, actor: StockActor, company?: StockCompany): Promise<{
        period: {
            from: string;
            to: string;
        };
        trackedProducts: number;
        stockValue: string | null;
        unknownCostCount: number | null;
        outOfStock: number;
        belowMinimum: number;
        entries: number;
        exits: number;
        internalConsumption: number;
        productionConsumption: number;
        losses: number;
        flow: {
            date: string;
            entries: number;
            exits: number;
        }[];
        exitsByType: {
            type: unknown;
            quantity: number;
        }[];
        valueTrend: {
            date: string;
            value: string | null;
            unknownCostCount: number;
        }[];
        recentMovements: {
            id: string;
            type: StockMovementType;
            quantityChange: number;
            reference: string | null;
            createdAt: Date;
            product: {
                id: string;
                name: string;
                sku: string;
            };
            location: {
                id: string;
                name: string;
            } | null;
            createdBy: {
                firstName: string;
                lastName: string;
            } | null;
        }[];
    }>;
    createEntry(input: CreateStockEntryDto, actor: StockActor, company?: StockCompany): Promise<StockOperation>;
    createExit(input: CreateStockExitDto, actor: StockActor, company?: StockCompany): Promise<StockOperation>;
    getExitDrafts(query: PageQuery, actor: StockActor, company?: StockCompany): Promise<{
        items: StockOperation[];
        total: number;
        page: number;
        pageSize: number;
    }>;
    updateExitDraft(id: string, input: CreateStockExitDto, actor: StockActor, company?: StockCompany): Promise<StockOperation>;
    validateExit(id: string, actor: StockActor, company?: StockCompany): Promise<StockOperation>;
    cancelExit(id: string, actor: StockActor, company?: StockCompany): Promise<StockOperation>;
    reverseExit(id: string, input: ReverseStockExitDto, actor: StockActor, company?: StockCompany): Promise<StockOperation>;
    getSupplierReturnSources(supplierId: string, actor: StockActor, company?: StockCompany): Promise<{
        id: string;
        reference: string;
        receivedAt: Date;
        purchaseOrderReference: string;
        supplierId: string;
        supplierName: string;
        items: {
            alreadyReturnedQuantity: number;
            remainingQuantity: number;
            productId: string;
            productName: string;
            sku: string;
            acceptedQuantity: number;
        }[];
    }[]>;
    private prepareExitSource;
    private getSupplierReturnSource;
    private assertSupplierReturnQuantities;
    createTransfer(input: CreateStockTransferDto, actor: StockActor, company?: StockCompany): Promise<StockOperation>;
    getTransfers(query: PageQuery, actor: StockActor, company?: StockCompany): Promise<{
        items: StockOperation[];
        total: number;
        page: number;
        pageSize: number;
    }>;
    createCount(input: CreateStockCountDto, actor: StockActor, company?: StockCompany): Promise<StockCount>;
    updateCount(id: string, input: StockCountLineDto[], actor: StockActor, company?: StockCompany): Promise<StockCount>;
    validateCount(id: string, actor: StockActor, company?: StockCompany): Promise<StockCount>;
    cancelCount(id: string, actor: StockActor, company?: StockCompany): Promise<StockCount>;
    getCounts(query: PageQuery, actor: StockActor, company?: StockCompany): Promise<{
        items: StockCount[];
        total: number;
        page: number;
        pageSize: number;
    }>;
    getCount(id: string, actor: StockActor, company?: StockCompany): Promise<StockCount>;
    getProductStock(productId: string, actor: StockActor, company?: StockCompany): Promise<{
        product: Product;
        locations: {
            id: string;
            name: string;
            quantity: number;
            stockValue: string | null;
        }[];
        movements: StockMovement[];
    }>;
    getTransfersPage(id: string, actor: StockActor, company?: StockCompany): Promise<StockOperation & {
        items: StockMovement[];
    }>;
    private postManualOperation;
    private assertLocation;
    private dateStart;
    private dateEnd;
    private assertDateRange;
}
export {};
