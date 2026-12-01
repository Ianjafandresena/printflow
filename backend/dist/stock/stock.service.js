var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { DataSource, In, IsNull, Not, QueryFailedError } from 'typeorm';
import { hasPermission } from '../rbac/legacy-permissions.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { Product } from '../products/entities/product.entity.js';
import { StockMovement } from '../products/entities/stock-movement.entity.js';
import { PrintingJob } from '../printing/entities/printing-job.entity.js';
import { Supplier } from '../suppliers/entities/supplier.entity.js';
import { PurchaseOrder } from '../procurement/entities/purchase-order.entity.js';
import { PurchaseReceipt } from '../procurement/entities/purchase-receipt.entity.js';
import { PurchaseReceiptItem } from '../procurement/entities/purchase-receipt-item.entity.js';
import { PurchaseReceiptStatus } from '../procurement/purchase-receipt-status.enum.js';
import { createReference } from '../common/utils/references.js';
import { roundQuantity } from '../common/utils/money.js';
import { StockBalance } from './entities/stock-balance.entity.js';
import { StockCount } from './entities/stock-count.entity.js';
import { StockCountItem } from './entities/stock-count-item.entity.js';
import { StockLocation } from './entities/stock-location.entity.js';
import { StockOperation } from './entities/stock-operation.entity.js';
import { StockOperationLine } from './entities/stock-operation-line.entity.js';
import { StockValueSnapshot } from './entities/stock-value-snapshot.entity.js';
import { applyStockOperation, defaultStockLocationId, ensureDefaultStockLocation, } from './stock-engine.js';
const STOCK_EXIT_TYPES = [
    'INTERNAL_CONSUMPTION',
    'PRODUCTION_CONSUMPTION',
    'LOSS',
    'EXPIRY',
    'SUPPLIER_RETURN',
    'OTHER',
];
function aggregateExitItems(input) {
    const quantities = new Map();
    for (const item of input) {
        quantities.set(item.productId, roundQuantity((quantities.get(item.productId) ?? 0) + item.quantity));
    }
    return [...quantities].map(([productId, quantity]) => ({ productId, quantity }));
}
function scopeWhere(company) {
    return { companyId: company?.companyId ?? IsNull() };
}
function decimalString(value) {
    if (typeof value === 'string')
        return value;
    return typeof value === 'number' && Number.isFinite(value)
        ? value.toFixed(2)
        : null;
}
function parsePage(query) {
    const parsedPage = Number(query.page);
    const parsedPageSize = Number(query.pageSize);
    const page = Math.max(1, Number.isInteger(parsedPage) ? parsedPage : 1);
    const pageSize = Math.min(100, Math.max(1, Number.isInteger(parsedPageSize) ? parsedPageSize : 20));
    return { page, pageSize, offset: (page - 1) * pageSize };
}
function requirePermission(actor, company, permission) {
    if (!hasPermission(actor.role, company, permission)) {
        throw new ForbiddenException('Permission insuffisante pour cette opération de stock.');
    }
}
function addParameter(values, value, where, expression) {
    values.push(value);
    where.push(expression(values.length));
}
function movementCostsVisible(actor, company) {
    return hasPermission(actor.role, company, PermissionCode.productsCostRead);
}
function hideMovementCosts(movements, actor, company) {
    if (movementCostsVisible(actor, company))
        return movements;
    for (const movement of movements) {
        movement.unitCost = null;
        if (movement.product)
            movement.product.averageCost = null;
    }
    return movements;
}
function hideCountCosts(count, actor, company) {
    if (!movementCostsVisible(actor, company)) {
        for (const item of count.items ?? [])
            item.product.averageCost = null;
    }
    return count;
}
let StockService = class StockService {
    dataSource;
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async findLocations(actor, company) {
        requirePermission(actor, company, PermissionCode.stockStateRead);
        await ensureDefaultStockLocation(this.dataSource.manager, company);
        return this.dataSource.getRepository(StockLocation).find({
            where: { ...scopeWhere(company), isActive: true },
            order: { isDefault: 'DESC', name: 'ASC' },
        });
    }
    async createLocation(input, actor, company) {
        requirePermission(actor, company, PermissionCode.stockLocationsManage);
        try {
            return await this.dataSource.getRepository(StockLocation).save({
                companyId: company?.companyId ?? null,
                name: input.name,
                isDefault: false,
                isActive: true,
            });
        }
        catch (error) {
            if (error instanceof QueryFailedError &&
                error.driverError.code === '23505') {
                throw new ConflictException('Un dépôt porte déjà ce nom.');
            }
            throw error;
        }
    }
    async getState(query, actor, company, requiredPermission = PermissionCode.stockStateRead) {
        requirePermission(actor, company, requiredPermission);
        const { page, pageSize, offset } = parsePage(query);
        const locationId = query.locationId ??
            (await defaultStockLocationId(this.dataSource.manager, company));
        await this.assertLocation(locationId, company);
        const values = [company?.companyId ?? null, locationId];
        const where = [
            'p."company_id" IS NOT DISTINCT FROM $1',
            'p."is_active" = true',
            'p."is_stock_tracked" = true',
        ];
        if (query.search?.trim()) {
            addParameter(values, `%${query.search.trim()}%`, where, (index) => `(p."name" ILIKE $${index} OR p."sku" ILIKE $${index})`);
        }
        if (query.category?.trim()) {
            addParameter(values, query.category.trim(), where, (index) => `p."category" = $${index}`);
        }
        const quantity = 'COALESCE(b."quantity", 0)';
        if (query.status === 'out')
            where.push(`${quantity} <= 0`);
        if (query.status === 'low') {
            where.push(`${quantity} > 0 AND ${quantity} <= p."minimum_stock"`);
        }
        if (query.status === 'available') {
            where.push(`${quantity} > p."minimum_stock"`);
        }
        if (query.status === 'alerts') {
            where.push(`${quantity} <= p."minimum_stock"`);
        }
        if (['unitCost', 'stockValue'].includes(query.sort ?? '') &&
            !movementCostsVisible(actor, company)) {
            throw new ForbiddenException('Permission insuffisante pour trier les coûts de stock.');
        }
        const whereSql = where.join(' AND ');
        const sortColumns = {
            sku: 'p."sku"',
            name: 'p."name"',
            category: 'p."category"',
            quantity,
            minimumStock: 'p."minimum_stock"',
            unitCost: 'p."average_cost"',
            stockValue: `${quantity} * p."average_cost"`,
            status: `CASE
        WHEN ${quantity} <= 0 THEN 0
        WHEN ${quantity} <= p."minimum_stock" THEN 1
        ELSE 2
      END`,
        };
        const sortColumn = sortColumns[query.sort ?? 'name'] ?? sortColumns.name;
        const direction = query.direction?.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
        const countResult = (await this.dataSource.query(`SELECT count(*)::integer AS total
       FROM "products" p
       LEFT JOIN "stock_balances" b
         ON b."product_id" = p."id"
         AND b."company_id" IS NOT DISTINCT FROM p."company_id"
         AND b."location_id" = $2
       WHERE ${whereSql}`, values));
        const dataValues = [...values, pageSize, offset];
        const rows = (await this.dataSource.query(`SELECT
         p."id", p."sku", p."name", p."category", p."unit_code",
         p."minimum_stock", p."average_cost",
         ${quantity}::numeric AS quantity,
         CASE
           WHEN ${quantity} <= 0 THEN 'out'
           WHEN ${quantity} <= p."minimum_stock" THEN 'low'
           ELSE 'available'
         END AS status
       FROM "products" p
       LEFT JOIN "stock_balances" b
         ON b."product_id" = p."id"
         AND b."company_id" IS NOT DISTINCT FROM p."company_id"
         AND b."location_id" = $2
       WHERE ${whereSql}
       ORDER BY ${sortColumn} ${direction} NULLS LAST, p."name" ASC
       LIMIT $${dataValues.length - 1} OFFSET $${dataValues.length}`, dataValues));
        const canReadCosts = movementCostsVisible(actor, company);
        const items = rows.map((row) => {
            const quantityValue = Number(row.quantity);
            const unitCost = canReadCosts ? decimalString(row.average_cost) : null;
            return {
                id: row.id,
                sku: row.sku,
                name: row.name,
                category: row.category,
                unitCode: row.unit_code,
                quantity: quantityValue,
                minimumStock: Number(row.minimum_stock),
                status: row.status,
                unitCost,
                stockValue: canReadCosts && unitCost !== null
                    ? (quantityValue * Number(unitCost)).toFixed(2)
                    : canReadCosts && quantityValue === 0
                        ? '0.00'
                        : null,
            };
        });
        return {
            items,
            total: Number(countResult[0]?.total ?? 0),
            page,
            pageSize,
        };
    }
    async getAlerts(query, actor, company) {
        requirePermission(actor, company, PermissionCode.stockAlertsRead);
        return this.getState({ ...query, status: 'alerts' }, actor, company, PermissionCode.stockAlertsRead);
    }
    async getMovements(query, actor, company) {
        requirePermission(actor, company, PermissionCode.stockMovementsRead);
        const { page, pageSize, offset } = parsePage(query);
        const movements = this.dataSource
            .getRepository(StockMovement)
            .createQueryBuilder('movement')
            .leftJoinAndSelect('movement.product', 'product')
            .leftJoinAndSelect('movement.createdBy', 'createdBy')
            .leftJoinAndSelect('movement.operation', 'operation')
            .leftJoinAndSelect('movement.location', 'location')
            .where('movement.companyId IS NOT DISTINCT FROM :companyId', {
            companyId: company?.companyId ?? null,
        });
        if (query.from)
            movements.andWhere('movement.createdAt >= :from', { from: this.dateStart(query.from) });
        if (query.to)
            movements.andWhere('movement.createdAt < :to', { to: this.dateEnd(query.to) });
        if (query.productId)
            movements.andWhere('movement.productId = :productId', { productId: query.productId });
        if (query.locationId) {
            await this.assertLocation(query.locationId, company);
            movements.andWhere('movement.locationId = :locationId', { locationId: query.locationId });
        }
        if (query.userId)
            movements.andWhere('movement.createdById = :userId', { userId: query.userId });
        if (query.origin)
            movements.andWhere('operation.sourceType = :origin', { origin: query.origin });
        if (query.type) {
            const allowedTypes = [
                'SALE', 'REFUND', 'RECEIPT', 'ADJUSTMENT', 'MANUAL_ENTRY',
                'INTERNAL_CONSUMPTION', 'PRODUCTION_CONSUMPTION', 'LOSS', 'EXPIRY',
                'SUPPLIER_RETURN', 'CUSTOMER_RETURN', 'TRANSFER_IN', 'TRANSFER_OUT',
                'INVENTORY_ADJUSTMENT', 'OPENING_BALANCE', 'REVERSAL',
            ];
            const requestedTypes = query.type.split(',').map((type) => type.trim()).filter(Boolean);
            if (requestedTypes.length === 0 ||
                requestedTypes.some((type) => !allowedTypes.includes(type))) {
                throw new BadRequestException('Type de mouvement invalide.');
            }
            if (requestedTypes.length === 1) {
                movements.andWhere('movement.type = :type', { type: requestedTypes[0] });
            }
            else {
                movements.andWhere('movement.type IN (:...types)', { types: requestedTypes });
            }
        }
        if (query.search?.trim()) {
            movements.andWhere('(product.name ILIKE :search OR product.sku ILIKE :search OR movement.reference ILIKE :search OR movement.reason ILIKE :search OR operation.sourceReference ILIKE :search OR createdBy.firstName ILIKE :search OR createdBy.lastName ILIKE :search)', { search: `%${query.search.trim()}%` });
        }
        const [items, total] = await movements
            .orderBy('movement.createdAt', 'DESC')
            .addOrderBy('movement.id', 'DESC')
            .skip(offset)
            .take(pageSize)
            .getManyAndCount();
        return {
            items: hideMovementCosts(items, actor, company),
            total,
            page,
            pageSize,
        };
    }
    async getMovement(id, actor, company) {
        requirePermission(actor, company, PermissionCode.stockMovementsRead);
        const movement = await this.dataSource.getRepository(StockMovement).findOne({
            where: { id, ...scopeWhere(company) },
            relations: { product: true, createdBy: true, operation: true, location: true },
        });
        if (!movement)
            throw new NotFoundException('Mouvement introuvable.');
        return hideMovementCosts([movement], actor, company)[0];
    }
    async getMovementUsers(actor, company) {
        requirePermission(actor, company, PermissionCode.stockMovementsRead);
        return this.dataSource
            .getRepository(StockMovement)
            .createQueryBuilder('movement')
            .innerJoin('movement.createdBy', 'user')
            .select('user.id', 'id')
            .addSelect('user.firstName', 'firstName')
            .addSelect('user.lastName', 'lastName')
            .where('movement.companyId IS NOT DISTINCT FROM :companyId', {
            companyId: company?.companyId ?? null,
        })
            .groupBy('user.id')
            .addGroupBy('user.firstName')
            .addGroupBy('user.lastName')
            .orderBy('user.firstName', 'ASC')
            .addOrderBy('user.lastName', 'ASC')
            .getRawMany();
    }
    async getDashboard(query, actor, company) {
        requirePermission(actor, company, PermissionCode.stockDashboardRead);
        const from = query.from ?? new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
        const to = query.to ?? new Date().toISOString().slice(0, 10);
        this.assertDateRange(from, to);
        if (query.locationId)
            await this.assertLocation(query.locationId, company);
        const companyId = company?.companyId ?? null;
        const locationCondition = query.locationId
            ? 'AND "location_id" = $2'
            : '';
        const stockValues = query.locationId ? [companyId, query.locationId] : [companyId];
        const stockSql = `
      SELECT
        count(*)::integer AS tracked_products,
        count(*) FILTER (WHERE COALESCE(b."quantity", 0) <= 0)::integer AS out_count,
        count(*) FILTER (
          WHERE COALESCE(b."quantity", 0) > 0
            AND COALESCE(b."quantity", 0) <= p."minimum_stock"
        )::integer AS low_count,
        CASE WHEN count(*) FILTER (
          WHERE COALESCE(b."quantity", 0) > 0 AND p."average_cost" IS NULL
        ) > 0 THEN NULL ELSE COALESCE(sum(COALESCE(b."quantity", 0) * p."average_cost"), 0) END AS value,
        count(*) FILTER (
          WHERE COALESCE(b."quantity", 0) > 0 AND p."average_cost" IS NULL
        )::integer AS unknown_cost_count
      FROM "products" p
      LEFT JOIN (
        SELECT "company_id", "product_id", sum("quantity") AS quantity
        FROM "stock_balances"
        WHERE "company_id" IS NOT DISTINCT FROM $1
        ${locationCondition}
        GROUP BY "company_id", "product_id"
      ) b
        ON b."product_id" = p."id"
        AND b."company_id" IS NOT DISTINCT FROM p."company_id"
      WHERE p."company_id" IS NOT DISTINCT FROM $1
        AND p."is_active" = true AND p."is_stock_tracked" = true
    `;
        const [stockSummary] = (await this.dataSource.query(stockSql, stockValues));
        const fromDate = this.dateStart(from);
        const toDate = this.dateEnd(to);
        const movementTypeRows = (await this.dataSource.query(`SELECT m."type", sum(m."quantity_change") AS quantity, count(*)::integer AS count
       FROM "stock_movements" m
       WHERE m."company_id" IS NOT DISTINCT FROM $1
         AND m."created_at" >= $2 AND m."created_at" < $3
         AND ($4::uuid IS NULL OR m."location_id" = $4)
       GROUP BY m."type"`, [companyId, fromDate, toDate, query.locationId ?? null]));
        const [entryTotalRow] = (await this.dataSource.query(`SELECT COALESCE(sum(m."quantity_change"), 0) AS quantity
       FROM "stock_movements" m
       WHERE m."company_id" IS NOT DISTINCT FROM $1
         AND m."created_at" >= $2 AND m."created_at" < $3
         AND m."quantity_change" > 0
         AND m."type" <> 'TRANSFER_IN'
         AND ($4::uuid IS NULL OR m."location_id" = $4)`, [companyId, fromDate, toDate, query.locationId ?? null]));
        const totals = new Map(movementTypeRows.map((row) => [String(row.type), Number(row.quantity)]));
        const flowRows = (await this.dataSource.query(`SELECT date_trunc('day', m."created_at")::date AS day,
         sum(CASE WHEN m."quantity_change" > 0 AND m."type" NOT IN ('TRANSFER_IN', 'TRANSFER_OUT')
             THEN m."quantity_change" ELSE 0 END) AS entries,
         sum(CASE WHEN m."quantity_change" < 0 AND m."type" NOT IN ('TRANSFER_IN', 'TRANSFER_OUT')
             THEN abs(m."quantity_change") ELSE 0 END) AS exits
       FROM "stock_movements" m
       WHERE m."company_id" IS NOT DISTINCT FROM $1
         AND m."created_at" >= $2 AND m."created_at" < $3
         AND ($4::uuid IS NULL OR m."location_id" = $4)
       GROUP BY day ORDER BY day`, [companyId, fromDate, toDate, query.locationId ?? null]));
        const exitTypes = movementTypeRows.filter((row) => Number(row.quantity) < 0 && !['TRANSFER_IN', 'TRANSFER_OUT'].includes(String(row.type)));
        const canReadCosts = movementCostsVisible(actor, company);
        const valueTrend = canReadCosts
            ? await this.dataSource.getRepository(StockValueSnapshot).find({
                where: {
                    ...scopeWhere(company),
                    locationId: query.locationId ?? IsNull(),
                },
                order: { createdAt: 'ASC' },
            }).then((rows) => rows.filter((row) => row.createdAt >= fromDate && row.createdAt < toDate).map((row) => ({
                date: row.createdAt.toISOString(),
                value: row.stockValue,
                unknownCostCount: row.unknownCostCount,
            })))
            : [];
        const recentMovements = hasPermission(actor.role, company, PermissionCode.stockMovementsRead)
            ? await this.dataSource.getRepository(StockMovement).find({
                where: scopeWhere(company),
                relations: { product: true, createdBy: true, operation: true, location: true },
                order: { createdAt: 'DESC' },
                take: 8,
            })
            : [];
        return {
            period: { from, to },
            trackedProducts: Number(stockSummary.tracked_products),
            stockValue: canReadCosts && stockSummary.value !== null
                ? decimalString(stockSummary.value)
                : null,
            unknownCostCount: canReadCosts ? Number(stockSummary.unknown_cost_count) : null,
            outOfStock: Number(stockSummary.out_count),
            belowMinimum: Number(stockSummary.low_count),
            entries: Number(entryTotalRow?.quantity ?? 0),
            exits: exitTypes.reduce((sum, row) => sum + Math.abs(Number(row.quantity)), 0),
            internalConsumption: Math.abs(totals.get('INTERNAL_CONSUMPTION') ?? 0),
            productionConsumption: Math.abs(totals.get('PRODUCTION_CONSUMPTION') ?? 0),
            losses: Math.abs(totals.get('LOSS') ?? 0) + Math.abs(totals.get('EXPIRY') ?? 0),
            flow: flowRows.map((row) => ({
                date: String(row.day).slice(0, 10),
                entries: Number(row.entries),
                exits: Number(row.exits),
            })),
            exitsByType: exitTypes.map((row) => ({
                type: row.type,
                quantity: Math.abs(Number(row.quantity)),
            })),
            valueTrend,
            recentMovements: hideMovementCosts(recentMovements, actor, company).map((movement) => ({
                id: movement.id,
                type: movement.type,
                quantityChange: movement.quantityChange,
                reference: movement.reference,
                createdAt: movement.createdAt,
                product: { id: movement.product.id, name: movement.product.name, sku: movement.product.sku },
                location: movement.location ? { id: movement.location.id, name: movement.location.name } : null,
                createdBy: movement.createdBy
                    ? { firstName: movement.createdBy.firstName, lastName: movement.createdBy.lastName }
                    : null,
            })),
        };
    }
    async createEntry(input, actor, company) {
        requirePermission(actor, company, PermissionCode.stockEntriesCreate);
        return this.postManualOperation(input, actor, company, input.type, 'STOCK_ENTRY');
    }
    async createExit(input, actor, company) {
        requirePermission(actor, company, PermissionCode.stockExitsCreate);
        return this.dataSource.transaction(async (manager) => {
            const operations = manager.getRepository(StockOperation);
            const existing = await operations.findOne({
                where: { ...scopeWhere(company), idempotencyKey: input.idempotencyKey },
                relations: { lines: { product: true }, location: true },
            });
            if (existing) {
                if (existing.createdById !== actor.id || existing.type !== input.type) {
                    throw new ConflictException('Cette clé d’opération a déjà été utilisée.');
                }
                return existing;
            }
            const location = await this.assertLocation(input.locationId, company, manager);
            const items = aggregateExitItems(input.items);
            const source = await this.prepareExitSource(manager, input, company, items);
            for (const item of items) {
                const product = await manager.getRepository(Product).findOne({
                    where: { id: item.productId, ...scopeWhere(company) },
                });
                if (!product)
                    throw new NotFoundException('Produit introuvable dans cette entreprise.');
                if (!product.isStockTracked) {
                    throw new BadRequestException(`${product.name} n’est pas suivi en stock.`);
                }
            }
            const operation = await operations.save(operations.create({
                companyId: company?.companyId ?? null,
                reference: createReference('STK'),
                type: input.type,
                status: 'DRAFT',
                idempotencyKey: input.idempotencyKey,
                locationId: location.id,
                sourceType: source.sourceType,
                sourceId: source.sourceId,
                sourceReference: source.sourceReference,
                destination: source.destination,
                supplierId: source.supplierId,
                purchaseReceiptId: source.purchaseReceiptId,
                reason: input.reason,
                comment: input.comment ?? null,
                createdById: actor.id,
                createdByMembershipId: company?.membershipId ?? null,
            }));
            const lineRepository = manager.getRepository(StockOperationLine);
            await lineRepository.save(items.map((item) => lineRepository.create({
                companyId: company?.companyId ?? null,
                operationId: operation.id,
                productId: item.productId,
                quantity: item.quantity,
            })));
            return operations.findOneOrFail({
                where: { id: operation.id, ...scopeWhere(company) },
                relations: { lines: { product: true }, location: true },
            });
        });
    }
    async getExitDrafts(query, actor, company) {
        requirePermission(actor, company, PermissionCode.stockExitsCreate);
        const { page, pageSize, offset } = parsePage(query);
        const [items, total] = await this.dataSource.getRepository(StockOperation).findAndCount({
            where: {
                ...scopeWhere(company),
                status: In(['DRAFT', 'CANCELLED']),
                type: In(STOCK_EXIT_TYPES),
            },
            relations: { lines: { product: true }, location: true },
            order: { createdAt: 'DESC' },
            skip: offset,
            take: pageSize,
        });
        return { items, total, page, pageSize };
    }
    async updateExitDraft(id, input, actor, company) {
        requirePermission(actor, company, PermissionCode.stockExitsCreate);
        return this.dataSource.transaction(async (manager) => {
            const operations = manager.getRepository(StockOperation);
            const operation = await operations.findOne({
                where: { id, ...scopeWhere(company) },
                lock: { mode: 'pessimistic_write' },
            });
            if (!operation)
                throw new NotFoundException('Sortie introuvable.');
            if (operation.status !== 'DRAFT' || !STOCK_EXIT_TYPES.includes(operation.type)) {
                throw new ConflictException('Seul un brouillon de sortie peut être modifié.');
            }
            if (operation.idempotencyKey !== input.idempotencyKey) {
                throw new ConflictException('La clé du brouillon ne correspond pas.');
            }
            const location = await this.assertLocation(input.locationId, company, manager);
            const items = aggregateExitItems(input.items);
            const source = await this.prepareExitSource(manager, input, company, items, operation.id);
            for (const item of items) {
                const product = await manager.getRepository(Product).findOne({
                    where: { id: item.productId, ...scopeWhere(company) },
                });
                if (!product)
                    throw new NotFoundException('Produit introuvable dans cette entreprise.');
                if (!product.isStockTracked) {
                    throw new BadRequestException(`${product.name} n’est pas suivi en stock.`);
                }
            }
            operation.type = input.type;
            operation.locationId = location.id;
            operation.sourceType = source.sourceType;
            operation.sourceId = source.sourceId;
            operation.sourceReference = source.sourceReference;
            operation.destination = source.destination;
            operation.supplierId = source.supplierId;
            operation.purchaseReceiptId = source.purchaseReceiptId;
            operation.reason = input.reason;
            operation.comment = input.comment ?? null;
            await operations.save(operation);
            const lineRepository = manager.getRepository(StockOperationLine);
            await lineRepository.delete({ operationId: operation.id, ...scopeWhere(company) });
            await lineRepository.save(items.map((item) => lineRepository.create({
                companyId: company?.companyId ?? null,
                operationId: operation.id,
                productId: item.productId,
                quantity: item.quantity,
            })));
            return operations.findOneOrFail({
                where: { id: operation.id, ...scopeWhere(company) },
                relations: { lines: { product: true }, location: true },
            });
        });
    }
    async validateExit(id, actor, company) {
        requirePermission(actor, company, PermissionCode.stockExitsCreate);
        return this.dataSource.transaction(async (manager) => {
            const operations = manager.getRepository(StockOperation);
            const operation = await operations.findOne({
                where: { id, ...scopeWhere(company) },
                lock: { mode: 'pessimistic_write' },
            });
            if (!operation)
                throw new NotFoundException('Sortie introuvable.');
            if (operation.status === 'POSTED')
                return operation;
            if (operation.status !== 'DRAFT' || !STOCK_EXIT_TYPES.includes(operation.type)) {
                throw new ConflictException('Cette sortie n’est plus un brouillon validable.');
            }
            if (!operation.locationId || !operation.reason) {
                throw new ConflictException('Le brouillon est incomplet et ne peut pas être validé.');
            }
            const lines = await manager.getRepository(StockOperationLine).find({
                where: { operationId: operation.id, ...scopeWhere(company) },
            });
            if (!lines.length)
                throw new BadRequestException('Ajoutez au moins un produit à la sortie.');
            const input = {
                locationId: operation.locationId,
                type: operation.type,
                reason: operation.reason,
                destination: operation.destination ?? undefined,
                reference: operation.sourceReference ?? undefined,
                sourceId: operation.sourceId ?? undefined,
                supplierId: operation.supplierId ?? undefined,
                purchaseReceiptId: operation.purchaseReceiptId ?? undefined,
                comment: operation.comment ?? undefined,
                idempotencyKey: operation.idempotencyKey,
                items: lines.map((line) => ({ productId: line.productId, quantity: line.quantity })),
            };
            await this.assertLocation(input.locationId, company, manager);
            await this.prepareExitSource(manager, input, company, aggregateExitItems(input.items), operation.id);
            const posted = await applyStockOperation(manager, actor, company, {
                existingOperationId: operation.id,
                type: operation.type,
                locationId: operation.locationId,
                reason: operation.reason,
                sourceType: operation.sourceType,
                sourceId: operation.sourceId,
                sourceReference: operation.sourceReference,
                destination: operation.destination,
                idempotencyKey: operation.idempotencyKey,
                lines: lines.map((line) => ({
                    productId: line.productId,
                    quantityChange: -line.quantity,
                })),
            });
            posted.validatedById = actor.id;
            posted.validatedByMembershipId = company?.membershipId ?? null;
            posted.validatedAt = new Date();
            await operations.save(posted);
            return operations.findOneOrFail({
                where: { id: posted.id, ...scopeWhere(company) },
                relations: { lines: { product: true }, location: true },
            });
        });
    }
    async cancelExit(id, actor, company) {
        requirePermission(actor, company, PermissionCode.stockExitsCreate);
        return this.dataSource.transaction(async (manager) => {
            const operations = manager.getRepository(StockOperation);
            const operation = await operations.findOne({
                where: { id, ...scopeWhere(company) },
                lock: { mode: 'pessimistic_write' },
            });
            if (!operation)
                throw new NotFoundException('Sortie introuvable.');
            if (operation.status !== 'DRAFT' || !STOCK_EXIT_TYPES.includes(operation.type)) {
                throw new ConflictException('Seul un brouillon de sortie peut être abandonné.');
            }
            operation.status = 'CANCELLED';
            operation.cancelledById = actor.id;
            operation.cancelledByMembershipId = company?.membershipId ?? null;
            operation.cancelledAt = new Date();
            if (operation.type === 'PRODUCTION_CONSUMPTION')
                operation.sourceId = null;
            await operations.save(operation);
            return operation;
        });
    }
    async reverseExit(id, input, actor, company) {
        requirePermission(actor, company, PermissionCode.stockExitsCreate);
        return this.dataSource.transaction(async (manager) => {
            const operations = manager.getRepository(StockOperation);
            const operation = await operations.findOne({
                where: { id, ...scopeWhere(company) },
                lock: { mode: 'pessimistic_write' },
            });
            if (!operation)
                throw new NotFoundException('Sortie introuvable.');
            if (operation.status !== 'POSTED' || !STOCK_EXIT_TYPES.includes(operation.type)) {
                throw new ConflictException('Seule une sortie validée peut être contre-passée.');
            }
            const movements = await manager.getRepository(StockMovement).find({
                where: { operationId: operation.id, companyId: company?.companyId ?? IsNull() },
                order: { productId: 'ASC' },
            });
            if (!movements.length || !movements[0].locationId) {
                throw new ConflictException('Les mouvements d’origine de cette sortie sont introuvables.');
            }
            if (movements.some((movement) => movement.locationId !== movements[0].locationId)) {
                throw new ConflictException('La sortie contient plusieurs dépôts et ne peut pas être contre-passée.');
            }
            const reversal = await applyStockOperation(manager, actor, company, {
                type: 'REVERSAL',
                locationId: movements[0].locationId,
                sourceType: 'STOCK_EXIT_REVERSAL',
                sourceId: operation.id,
                sourceReference: operation.reference,
                sourceOperationId: operation.id,
                reason: input.reason,
                comment: input.comment ?? null,
                lines: movements.map((movement) => ({
                    productId: movement.productId,
                    quantityChange: Math.abs(movement.quantityChange),
                    unitCost: movement.unitCost ?? undefined,
                })),
            });
            operation.status = 'REVERSED';
            await operations.save(operation);
            return reversal;
        });
    }
    async getSupplierReturnSources(supplierId, actor, company) {
        requirePermission(actor, company, PermissionCode.stockExitsCreate);
        const supplier = await this.dataSource.getRepository(Supplier).findOne({
            where: { id: supplierId, ...scopeWhere(company) },
        });
        if (!supplier)
            throw new NotFoundException('Fournisseur introuvable.');
        const receipts = await this.dataSource.getRepository(PurchaseReceipt)
            .createQueryBuilder('receipt')
            .innerJoinAndSelect('receipt.purchaseOrder', 'purchaseOrder')
            .innerJoinAndSelect('purchaseOrder.supplier', 'supplier')
            .leftJoinAndSelect('receipt.items', 'receiptItem')
            .leftJoinAndSelect('receiptItem.product', 'product')
            .where('receipt.companyId IS NOT DISTINCT FROM :companyId', {
            companyId: company?.companyId ?? null,
        })
            .andWhere('purchaseOrder.companyId IS NOT DISTINCT FROM :companyId', {
            companyId: company?.companyId ?? null,
        })
            .andWhere('receipt.status = :status', { status: PurchaseReceiptStatus.VALIDATED })
            .andWhere('purchaseOrder.supplierId = :supplierId', { supplierId })
            .orderBy('receipt.receivedAt', 'DESC')
            .getMany();
        if (!receipts.length)
            return [];
        const receiptIds = receipts.map((receipt) => receipt.id);
        const returnedRows = await this.dataSource.getRepository(StockMovement)
            .createQueryBuilder('movement')
            .innerJoin('movement.operation', 'operation')
            .select('operation.purchaseReceiptId', 'receiptId')
            .addSelect('movement.productId', 'productId')
            .addSelect('SUM(ABS(movement.quantityChange))', 'quantity')
            .where('operation.companyId IS NOT DISTINCT FROM :companyId', {
            companyId: company?.companyId ?? null,
        })
            .andWhere('operation.purchaseReceiptId IN (:...receiptIds)', { receiptIds })
            .andWhere('operation.type = :type', { type: 'SUPPLIER_RETURN' })
            .andWhere('operation.status = :status', { status: 'POSTED' })
            .andWhere('movement.type = :movementType', { movementType: 'SUPPLIER_RETURN' })
            .groupBy('operation.purchaseReceiptId')
            .addGroupBy('movement.productId')
            .getRawMany();
        const returned = new Map(returnedRows.map((row) => [`${row.receiptId}:${row.productId}`, Number(row.quantity)]));
        return receipts.map((receipt) => {
            const items = new Map();
            for (const item of receipt.items ?? []) {
                const current = items.get(item.productId);
                items.set(item.productId, {
                    productId: item.productId,
                    productName: item.product?.name ?? item.productName,
                    sku: item.product?.sku ?? '',
                    acceptedQuantity: roundQuantity((current?.acceptedQuantity ?? 0) + item.acceptedQuantity),
                });
            }
            return {
                id: receipt.id,
                reference: receipt.reference,
                receivedAt: receipt.receivedAt,
                purchaseOrderReference: receipt.purchaseOrder.reference,
                supplierId: receipt.purchaseOrder.supplierId,
                supplierName: receipt.purchaseOrder.supplier.name,
                items: [...items.values()].map((item) => {
                    const alreadyReturned = returned.get(`${receipt.id}:${item.productId}`) ?? 0;
                    return {
                        ...item,
                        alreadyReturnedQuantity: alreadyReturned,
                        remainingQuantity: roundQuantity(Math.max(0, item.acceptedQuantity - alreadyReturned)),
                    };
                }).filter((item) => item.remainingQuantity > 0),
            };
        }).filter((receipt) => receipt.items.length > 0);
    }
    async prepareExitSource(manager, input, company, items, ignoreOperationId) {
        if (input.type === 'PRODUCTION_CONSUMPTION') {
            if (!input.sourceId) {
                throw new BadRequestException('Sélectionnez la commande d’impression concernée.');
            }
            if (input.supplierId || input.purchaseReceiptId) {
                throw new BadRequestException('Les références fournisseur sont réservées aux retours fournisseur.');
            }
            const job = await manager.getRepository(PrintingJob).findOne({
                where: { id: input.sourceId, ...scopeWhere(company) },
            });
            if (!job)
                throw new NotFoundException('Commande d’impression introuvable.');
            const duplicate = await manager.getRepository(StockOperation).findOne({
                where: {
                    ...scopeWhere(company),
                    type: 'PRODUCTION_CONSUMPTION',
                    sourceType: 'PRINTING_JOB',
                    sourceId: job.id,
                    ...(ignoreOperationId ? { id: Not(ignoreOperationId) } : {}),
                },
            });
            if (duplicate) {
                throw new ConflictException('Une consommation de production est déjà enregistrée pour cette commande.');
            }
            return {
                sourceType: 'PRINTING_JOB',
                sourceId: job.id,
                sourceReference: input.reference || job.reference,
                destination: input.destination ?? null,
                supplierId: null,
                purchaseReceiptId: null,
            };
        }
        if (input.type === 'SUPPLIER_RETURN') {
            if (input.sourceId) {
                throw new BadRequestException('La commande d’impression ne peut pas être liée à un retour fournisseur.');
            }
            if (!input.supplierId || !input.purchaseReceiptId) {
                throw new BadRequestException('Sélectionnez le fournisseur et la réception d’origine.');
            }
            const source = await this.getSupplierReturnSource(manager, input.supplierId, input.purchaseReceiptId, company, true);
            await this.assertSupplierReturnQuantities(manager, source, items, company);
            return {
                sourceType: 'SUPPLIER_RETURN',
                sourceId: null,
                sourceReference: input.reference || source.receipt.reference,
                destination: source.supplier.name,
                supplierId: source.supplier.id,
                purchaseReceiptId: source.receipt.id,
            };
        }
        if (input.sourceId || input.supplierId || input.purchaseReceiptId) {
            throw new BadRequestException('La source sélectionnée ne correspond pas au motif de sortie.');
        }
        return {
            sourceType: null,
            sourceId: null,
            sourceReference: input.reference ?? null,
            destination: input.destination ?? null,
            supplierId: null,
            purchaseReceiptId: null,
        };
    }
    async getSupplierReturnSource(manager, supplierId, receiptId, company, lock) {
        const supplier = await manager.getRepository(Supplier).findOne({
            where: { id: supplierId, ...scopeWhere(company) },
        });
        if (!supplier)
            throw new NotFoundException('Fournisseur introuvable.');
        const receipt = await manager.getRepository(PurchaseReceipt).findOne({
            where: {
                id: receiptId,
                ...scopeWhere(company),
                status: PurchaseReceiptStatus.VALIDATED,
            },
            ...(lock ? { lock: { mode: 'pessimistic_write' } } : {}),
        });
        if (!receipt) {
            throw new NotFoundException('Réception validée introuvable dans cette entreprise.');
        }
        const purchaseOrder = await manager.getRepository(PurchaseOrder).findOne({
            where: { id: receipt.purchaseOrderId, ...scopeWhere(company) },
            relations: { supplier: true },
        });
        if (!purchaseOrder || purchaseOrder.supplierId !== supplier.id) {
            throw new BadRequestException('La réception ne correspond pas au fournisseur sélectionné.');
        }
        const items = await manager.getRepository(PurchaseReceiptItem).find({
            where: { purchaseReceiptId: receipt.id, ...scopeWhere(company) },
            relations: { product: true },
        });
        return { supplier, receipt, purchaseOrder, items };
    }
    async assertSupplierReturnQuantities(manager, source, requestedItems, company) {
        const acceptedByProduct = new Map();
        for (const item of source.items) {
            acceptedByProduct.set(item.productId, roundQuantity((acceptedByProduct.get(item.productId) ?? 0) + item.acceptedQuantity));
        }
        const returnedRows = await manager.getRepository(StockMovement)
            .createQueryBuilder('movement')
            .innerJoin('movement.operation', 'operation')
            .select('movement.productId', 'productId')
            .addSelect('SUM(ABS(movement.quantityChange))', 'quantity')
            .where('operation.companyId IS NOT DISTINCT FROM :companyId', {
            companyId: company?.companyId ?? null,
        })
            .andWhere('operation.purchaseReceiptId = :receiptId', { receiptId: source.receipt.id })
            .andWhere('operation.type = :type', { type: 'SUPPLIER_RETURN' })
            .andWhere('operation.status = :status', { status: 'POSTED' })
            .andWhere('movement.type = :movementType', { movementType: 'SUPPLIER_RETURN' })
            .groupBy('movement.productId')
            .getRawMany();
        const returnedByProduct = new Map(returnedRows.map((row) => [row.productId, Number(row.quantity)]));
        for (const requested of requestedItems) {
            const accepted = acceptedByProduct.get(requested.productId);
            if (accepted === undefined) {
                throw new BadRequestException('Un produit sélectionné ne figure pas sur la réception d’origine.');
            }
            const remaining = roundQuantity(Math.max(0, accepted - (returnedByProduct.get(requested.productId) ?? 0)));
            if (requested.quantity > remaining) {
                const product = source.items.find((item) => item.productId === requested.productId);
                throw new BadRequestException(`Quantité de retour supérieure au reste accepté pour ${product?.productName ?? 'ce produit'} (${remaining}).`);
            }
        }
    }
    async createTransfer(input, actor, company) {
        requirePermission(actor, company, PermissionCode.stockTransfersManage);
        return this.dataSource.transaction((manager) => applyStockOperation(manager, actor, company, {
            type: 'TRANSFER',
            sourceLocationId: input.sourceLocationId,
            destinationLocationId: input.destinationLocationId,
            comment: input.comment ?? null,
            sourceType: 'STOCK_TRANSFER',
            idempotencyKey: input.idempotencyKey ?? null,
            lines: input.items.map((item) => ({
                productId: item.productId,
                quantityChange: item.quantity,
                unitCost: item.unitCost?.toFixed(2),
            })),
        }));
    }
    async getTransfers(query, actor, company) {
        requirePermission(actor, company, PermissionCode.stockTransfersManage);
        const { page, pageSize, offset } = parsePage(query);
        const [items, total] = await this.dataSource.getRepository(StockOperation).findAndCount({
            where: { ...scopeWhere(company), type: 'TRANSFER' },
            order: { createdAt: 'DESC' },
            skip: offset,
            take: pageSize,
        });
        return { items, total, page, pageSize };
    }
    async createCount(input, actor, company) {
        requirePermission(actor, company, PermissionCode.stockInventoriesManage);
        return this.dataSource.transaction(async (manager) => {
            const location = await this.assertLocation(input.locationId, company, manager);
            const products = await manager.getRepository(Product).find({
                where: { ...scopeWhere(company), isActive: true, isStockTracked: true },
                order: { name: 'ASC' },
            });
            const countRepository = manager.getRepository(StockCount);
            const count = await countRepository.save(countRepository.create({
                companyId: company?.companyId ?? null,
                reference: createReference('INV'),
                locationId: location.id,
                status: 'DRAFT',
                comment: input.comment ?? null,
                createdById: actor.id,
                createdByMembershipId: company?.membershipId ?? null,
                validatedById: null,
                validatedByMembershipId: null,
                validatedAt: null,
            }));
            const balances = manager.getRepository(StockBalance);
            const items = manager.getRepository(StockCountItem);
            const countItems = [];
            for (const product of products) {
                const balance = await balances.findOne({
                    where: {
                        ...scopeWhere(company),
                        locationId: location.id,
                        productId: product.id,
                    },
                });
                countItems.push(items.create({
                    companyId: company?.companyId ?? null,
                    countId: count.id,
                    productId: product.id,
                    expectedQuantity: balance?.quantity ?? 0,
                    countedQuantity: null,
                    quantityChange: null,
                }));
            }
            if (countItems.length)
                await items.save(countItems);
            const created = await countRepository.findOneOrFail({
                where: { id: count.id, ...scopeWhere(company) },
                relations: { items: { product: true }, location: true },
            });
            return hideCountCosts(created, actor, company);
        });
    }
    async updateCount(id, input, actor, company) {
        requirePermission(actor, company, PermissionCode.stockInventoriesManage);
        return this.dataSource.transaction(async (manager) => {
            const count = await manager.getRepository(StockCount).findOne({
                where: { id, ...scopeWhere(company) },
                lock: { mode: 'pessimistic_write' },
            });
            if (!count)
                throw new NotFoundException('Inventaire introuvable.');
            if (count.status !== 'DRAFT') {
                throw new ConflictException('Seul un inventaire en brouillon peut être modifié.');
            }
            const itemRepository = manager.getRepository(StockCountItem);
            const items = await itemRepository.find({
                where: { countId: count.id, ...scopeWhere(company) },
            });
            const itemByProduct = new Map(items.map((item) => [item.productId, item]));
            for (const line of input) {
                const item = itemByProduct.get(line.productId);
                if (!item) {
                    throw new BadRequestException('Le produit ne fait pas partie de cet inventaire.');
                }
                item.countedQuantity = roundQuantity(line.countedQuantity);
                item.quantityChange = roundQuantity(line.countedQuantity - item.expectedQuantity);
            }
            await itemRepository.save(items);
            const updated = await manager.getRepository(StockCount).findOneOrFail({
                where: { id: count.id, ...scopeWhere(company) },
                relations: { items: { product: true }, location: true },
            });
            return hideCountCosts(updated, actor, company);
        });
    }
    async validateCount(id, actor, company) {
        requirePermission(actor, company, PermissionCode.stockInventoriesManage);
        return this.dataSource.transaction(async (manager) => {
            const countRepository = manager.getRepository(StockCount);
            const count = await countRepository.findOne({
                where: { id, ...scopeWhere(company) },
                lock: { mode: 'pessimistic_write' },
            });
            if (!count)
                throw new NotFoundException('Inventaire introuvable.');
            if (count.status !== 'DRAFT') {
                throw new ConflictException('Cet inventaire n’est plus en brouillon.');
            }
            const items = await manager.getRepository(StockCountItem).find({
                where: { countId: count.id, ...scopeWhere(company) },
            });
            if (!items.length || items.some((item) => item.countedQuantity === null)) {
                throw new BadRequestException('Saisissez le comptage de tous les produits avant validation.');
            }
            const balances = manager.getRepository(StockBalance);
            for (const item of items) {
                const balance = await balances.findOne({
                    where: {
                        ...scopeWhere(company),
                        locationId: count.locationId,
                        productId: item.productId,
                    },
                    lock: { mode: 'pessimistic_write' },
                });
                const currentQuantity = balance?.quantity ?? 0;
                if (currentQuantity !== item.expectedQuantity) {
                    throw new ConflictException('Le stock a changé pendant le comptage. Annulez cet inventaire et démarrez-en un nouveau.');
                }
            }
            const adjustments = items
                .map((item) => ({
                productId: item.productId,
                quantityChange: item.quantityChange ?? 0,
            }))
                .filter((line) => line.quantityChange !== 0);
            if (adjustments.length) {
                await applyStockOperation(manager, actor, company, {
                    type: 'INVENTORY_ADJUSTMENT',
                    locationId: count.locationId,
                    sourceType: 'STOCK_COUNT',
                    sourceId: count.id,
                    sourceReference: count.reference,
                    reason: 'Régularisation après inventaire physique',
                    comment: count.comment,
                    lines: adjustments,
                });
            }
            count.status = 'VALIDATED';
            count.validatedById = actor.id;
            count.validatedByMembershipId = company?.membershipId ?? null;
            count.validatedAt = new Date();
            await countRepository.save(count);
            const validated = await countRepository.findOneOrFail({
                where: { id: count.id, ...scopeWhere(company) },
                relations: { items: { product: true }, location: true },
            });
            return hideCountCosts(validated, actor, company);
        });
    }
    async cancelCount(id, actor, company) {
        requirePermission(actor, company, PermissionCode.stockInventoriesManage);
        const counts = this.dataSource.getRepository(StockCount);
        const count = await counts.findOneBy({ id, ...scopeWhere(company) });
        if (!count)
            throw new NotFoundException('Inventaire introuvable.');
        if (count.status !== 'DRAFT') {
            throw new ConflictException('Seul un inventaire en brouillon peut être annulé.');
        }
        count.status = 'CANCELLED';
        return counts.save(count);
    }
    async getCounts(query, actor, company) {
        requirePermission(actor, company, PermissionCode.stockInventoriesManage);
        const { page, pageSize, offset } = parsePage(query);
        const [items, total] = await this.dataSource.getRepository(StockCount).findAndCount({
            where: scopeWhere(company),
            relations: { location: true },
            order: { createdAt: 'DESC' },
            skip: offset,
            take: pageSize,
        });
        return { items, total, page, pageSize };
    }
    async getCount(id, actor, company) {
        requirePermission(actor, company, PermissionCode.stockInventoriesManage);
        const count = await this.dataSource.getRepository(StockCount).findOne({
            where: { id, ...scopeWhere(company) },
            relations: { items: { product: true }, location: true },
        });
        if (!count)
            throw new NotFoundException('Inventaire introuvable.');
        return hideCountCosts(count, actor, company);
    }
    async getProductStock(productId, actor, company) {
        requirePermission(actor, company, PermissionCode.stockStateRead);
        const product = await this.dataSource.getRepository(Product).findOne({
            where: { id: productId, ...scopeWhere(company), isStockTracked: true },
        });
        if (!product)
            throw new NotFoundException('Produit suivi en stock introuvable.');
        const [balances, movements] = await Promise.all([
            this.dataSource.getRepository(StockBalance).find({
                where: { ...scopeWhere(company), productId },
            }),
            this.dataSource.getRepository(StockMovement).find({
                where: { ...scopeWhere(company), productId },
                relations: { location: true, operation: true, createdBy: true },
                order: { createdAt: 'DESC' },
                take: 50,
            }),
        ]);
        const locations = await this.dataSource.getRepository(StockLocation).find({
            where: { ...scopeWhere(company), isActive: true },
        });
        const canReadCosts = movementCostsVisible(actor, company);
        if (!canReadCosts)
            product.averageCost = null;
        const locationBalances = locations.map((location) => {
            const balance = balances.find((item) => item.locationId === location.id);
            const quantity = balance?.quantity ?? 0;
            return {
                id: location.id,
                name: location.name,
                quantity,
                stockValue: canReadCosts && product.averageCost !== null
                    ? (quantity * Number(product.averageCost)).toFixed(2)
                    : null,
            };
        });
        return {
            product,
            locations: locationBalances,
            movements: hideMovementCosts(movements, actor, company),
        };
    }
    async getTransfersPage(id, actor, company) {
        requirePermission(actor, company, PermissionCode.stockTransfersManage);
        const operation = await this.dataSource.getRepository(StockOperation).findOne({
            where: { id, ...scopeWhere(company), type: 'TRANSFER' },
        });
        if (!operation)
            throw new NotFoundException('Transfert introuvable.');
        const items = await this.dataSource.getRepository(StockMovement).find({
            where: { operationId: operation.id, ...scopeWhere(company) },
            relations: { product: true, location: true, createdBy: true },
            order: { product: { name: 'ASC' } },
        });
        return Object.assign(operation, {
            items: hideMovementCosts(items, actor, company),
        });
    }
    async postManualOperation(input, actor, company, type, sourceType) {
        let sourceId = null;
        if (type === 'PRODUCTION_CONSUMPTION' && 'sourceId' in input) {
            sourceId = input.sourceId ?? null;
        }
        const destination = 'destination' in input ? input.destination : undefined;
        if (type === 'SUPPLIER_RETURN') {
            if (!destination) {
                throw new BadRequestException('Indiquez le fournisseur destinataire du retour.');
            }
            const supplier = await this.dataSource.getRepository(Supplier).findOne({
                where: { name: destination, ...scopeWhere(company) },
            });
            if (!supplier) {
                throw new NotFoundException('Le fournisseur sélectionné est introuvable.');
            }
            sourceId = null;
            sourceType = 'SUPPLIER_RETURN';
        }
        return this.dataSource.transaction((manager) => applyStockOperation(manager, actor, company, {
            type,
            locationId: input.locationId,
            reason: input.reason,
            destination: destination ?? null,
            sourceType,
            sourceId,
            sourceReference: input.reference ?? null,
            comment: input.comment ?? null,
            idempotencyKey: input.idempotencyKey ?? null,
            lines: input.items.map((item) => ({
                productId: item.productId,
                quantityChange: type === 'MANUAL_ENTRY' || type === 'CUSTOMER_RETURN'
                    ? item.quantity
                    : -item.quantity,
                unitCost: item.unitCost?.toFixed(2),
            })),
        }));
    }
    async assertLocation(id, company, manager = this.dataSource.manager) {
        const location = await manager.getRepository(StockLocation).findOne({
            where: { id, ...scopeWhere(company), isActive: true },
        });
        if (!location)
            throw new NotFoundException('Dépôt introuvable ou inactif.');
        return location;
    }
    dateStart(day) {
        const parsed = new Date(`${day}T00:00:00.000Z`);
        if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== day) {
            throw new BadRequestException('Date de début invalide.');
        }
        return parsed;
    }
    dateEnd(day) {
        const parsed = this.dateStart(day);
        parsed.setUTCDate(parsed.getUTCDate() + 1);
        return parsed;
    }
    assertDateRange(from, to) {
        if (this.dateStart(from) > this.dateStart(to)) {
            throw new BadRequestException('La date de début doit précéder la date de fin.');
        }
    }
};
StockService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [DataSource])
], StockService);
export { StockService };
//# sourceMappingURL=stock.service.js.map