import type { AuthenticatedRequest } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CreateStockCountDto, CreateStockEntryDto, CreateStockExitDto, CreateStockLocationDto, CreateStockTransferDto, ReverseStockExitDto, UpdateStockCountDto } from './dto/stock-operation.dto.js';
import { StockService } from './stock.service.js';
interface StockRequest extends AuthenticatedRequest {
    company?: CompanyRequestContext;
}
export declare class StockController {
    private readonly stock;
    constructor(stock: StockService);
    locations(request: StockRequest): Promise<import("./entities/stock-location.entity.js").StockLocation[]>;
    createLocation(input: CreateStockLocationDto, request: StockRequest): Promise<import("./entities/stock-location.entity.js").StockLocation>;
    dashboard(query: {
        from?: string;
        to?: string;
        locationId?: string;
    }, request: StockRequest): Promise<{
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
            type: import("../products/entities/stock-movement.entity.js").StockMovementType;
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
    state(query: {
        page?: string;
        pageSize?: string;
        locationId?: string;
        search?: string;
        category?: string;
        status?: 'available' | 'low' | 'out' | 'alerts';
        sort?: string;
        direction?: string;
    }, request: StockRequest): Promise<{
        items: {
            [x: string]: unknown;
        }[];
        total: number;
        page: number;
        pageSize: number;
    }>;
    alerts(query: {
        page?: string;
        pageSize?: string;
        locationId?: string;
        search?: string;
    }, request: StockRequest): Promise<{
        items: {
            [x: string]: unknown;
        }[];
        total: number;
        page: number;
        pageSize: number;
    }>;
    movements(query: {
        page?: string;
        pageSize?: string;
        from?: string;
        to?: string;
        productId?: string;
        type?: string;
        locationId?: string;
        userId?: string;
        origin?: string;
        search?: string;
    }, request: StockRequest): Promise<{
        items: import("../products/entities/stock-movement.entity.js").StockMovement[];
        total: number;
        page: number;
        pageSize: number;
    }>;
    movementUsers(request: StockRequest): Promise<{
        id: string;
        firstName: string;
        lastName: string;
    }[]>;
    movement(id: string, request: StockRequest): Promise<import("../products/entities/stock-movement.entity.js").StockMovement>;
    productStock(productId: string, request: StockRequest): Promise<{
        product: import("../products/entities/product.entity.js").Product;
        locations: {
            id: string;
            name: string;
            quantity: number;
            stockValue: string | null;
        }[];
        movements: import("../products/entities/stock-movement.entity.js").StockMovement[];
    }>;
    entry(input: CreateStockEntryDto, request: StockRequest): Promise<import("./entities/stock-operation.entity.js").StockOperation>;
    exit(input: CreateStockExitDto, request: StockRequest): Promise<import("./entities/stock-operation.entity.js").StockOperation>;
    exitDrafts(query: {
        page?: string;
        pageSize?: string;
    }, request: StockRequest): Promise<{
        items: import("./entities/stock-operation.entity.js").StockOperation[];
        total: number;
        page: number;
        pageSize: number;
    }>;
    updateExitDraft(id: string, input: CreateStockExitDto, request: StockRequest): Promise<import("./entities/stock-operation.entity.js").StockOperation>;
    validateExit(id: string, request: StockRequest): Promise<import("./entities/stock-operation.entity.js").StockOperation>;
    cancelExit(id: string, request: StockRequest): Promise<import("./entities/stock-operation.entity.js").StockOperation>;
    reverseExit(id: string, input: ReverseStockExitDto, request: StockRequest): Promise<import("./entities/stock-operation.entity.js").StockOperation>;
    supplierReturnSources(supplierId: string, request: StockRequest): Promise<{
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
    transfers(query: {
        page?: string;
        pageSize?: string;
    }, request: StockRequest): Promise<{
        items: import("./entities/stock-operation.entity.js").StockOperation[];
        total: number;
        page: number;
        pageSize: number;
    }>;
    transfer(input: CreateStockTransferDto, request: StockRequest): Promise<import("./entities/stock-operation.entity.js").StockOperation>;
    transferDetails(id: string, request: StockRequest): Promise<import("./entities/stock-operation.entity.js").StockOperation & {
        items: import("../products/entities/stock-movement.entity.js").StockMovement[];
    }>;
    counts(query: {
        page?: string;
        pageSize?: string;
    }, request: StockRequest): Promise<{
        items: import("./entities/stock-count.entity.js").StockCount[];
        total: number;
        page: number;
        pageSize: number;
    }>;
    createCount(input: CreateStockCountDto, request: StockRequest): Promise<import("./entities/stock-count.entity.js").StockCount>;
    count(id: string, request: StockRequest): Promise<import("./entities/stock-count.entity.js").StockCount>;
    updateCount(id: string, input: UpdateStockCountDto, request: StockRequest): Promise<import("./entities/stock-count.entity.js").StockCount>;
    validateCount(id: string, request: StockRequest): Promise<import("./entities/stock-count.entity.js").StockCount>;
    cancelCount(id: string, request: StockRequest): Promise<import("./entities/stock-count.entity.js").StockCount>;
}
export {};
