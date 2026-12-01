var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, QueryFailedError, Repository } from 'typeorm';
import { CashService } from '../cash/cash.service.js';
import { calculateLineTotal, calculateUnitCost, roundQuantity, sumMoney, } from '../common/utils/money.js';
import { createReference } from '../common/utils/references.js';
import { Product } from '../products/entities/product.entity.js';
import { PRODUCT_UNIT_LABELS } from '../products/product-unit.js';
import { PaymentMethod, SaleStatus } from './sale-status.enum.js';
import { SaleItem } from './entities/sale-item.entity.js';
import { SaleRefund } from './entities/sale-refund.entity.js';
import { Sale } from './entities/sale.entity.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { hasPermission } from '../rbac/legacy-permissions.js';
import { applyStockOperation, defaultStockLocationId } from '../stock/stock-engine.js';
let SalesService = class SalesService {
    sales;
    dataSource;
    cash;
    constructor(sales, dataSource, cash) {
        this.sales = sales;
        this.dataSource = dataSource;
        this.cash = cash;
    }
    async findAll(actor, company) {
        const query = this.sales
            .createQueryBuilder('sale')
            .leftJoinAndSelect('sale.employee', 'employee')
            .leftJoinAndSelect('sale.items', 'items')
            .leftJoinAndSelect('items.product', 'product')
            .leftJoinAndSelect('sale.refunds', 'refunds')
            .orderBy('sale.createdAt', 'DESC')
            .take(100);
        query.where(company ? 'sale.companyId = :companyId' : 'sale.companyId IS NULL', company ? { companyId: company.companyId } : {});
        const canReadAll = hasPermission(actor.role, company, PermissionCode.salesReadAll);
        if (!canReadAll) {
            query.andWhere('sale.employeeId = :employeeId', {
                employeeId: actor.id,
            });
        }
        const sales = await query.getMany();
        return !hasPermission(actor.role, company, PermissionCode.salesCostsRead)
            ? sales.map((sale) => this.hideUnitCosts(sale))
            : sales;
    }
    async create(input, actor, company) {
        if (!hasPermission(actor.role, company, PermissionCode.salesCreate)) {
            throw new ForbiddenException('Permission insuffisante pour créer une vente.');
        }
        try {
            return await this.dataSource.transaction(async (manager) => {
                const sales = manager.getRepository(Sale);
                await manager.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [
                    `sales:${company?.companyId ?? 'legacy'}:${input.idempotencyKey}`,
                ]);
                const existing = await sales.findOne({
                    where: {
                        idempotencyKey: input.idempotencyKey,
                        companyId: company?.companyId ?? IsNull(),
                    },
                    relations: { employee: true, items: { product: true } },
                });
                if (existing) {
                    if (existing.employeeId !== actor.id) {
                        throw new ConflictException('Cette clé de transaction a déjà été utilisée.');
                    }
                    return !hasPermission(actor.role, company, PermissionCode.salesCostsRead)
                        ? this.hideUnitCosts(existing)
                        : existing;
                }
                const productRepository = manager.getRepository(Product);
                const preparedItems = [];
                const productsById = new Map();
                const quantitiesByProduct = new Map();
                for (const line of input.items) {
                    let product = productsById.get(line.productId);
                    if (!product) {
                        product = await productRepository.findOne({
                            where: {
                                id: line.productId,
                                isActive: true,
                                companyId: company?.companyId ?? IsNull(),
                            },
                            lock: { mode: 'pessimistic_write' },
                        }) ?? undefined;
                        if (!product) {
                            throw new NotFoundException(`Produit ${line.productId} introuvable.`);
                        }
                        productsById.set(line.productId, product);
                    }
                    const unitType = line.unitType ?? 'BASE';
                    if (unitType === 'PACK' && !Number.isInteger(line.quantity)) {
                        throw new BadRequestException(`Le nombre de conditionnements pour ${product.name} doit être entier.`);
                    }
                    if (unitType === 'PACK' && (!product.packageName || !product.packageQuantity || !product.packagePrice)) {
                        throw new BadRequestException(`Le conditionnement de ${product.name} n’est pas disponible.`);
                    }
                    const baseQuantity = roundQuantity(line.quantity *
                        (unitType === 'PACK' ? product.packageQuantity : 1));
                    if (baseQuantity > 100000000) {
                        throw new BadRequestException(`La quantité demandée pour ${product.name} dépasse la limite autorisée.`);
                    }
                    const unitPrice = unitType === 'PACK'
                        ? product.packagePrice
                        : product.unitPrice;
                    const unitLabel = unitType === 'PACK'
                        ? product.packageName
                        : PRODUCT_UNIT_LABELS[product.unitCode];
                    if (product.isStockTracked) {
                        quantitiesByProduct.set(product.id, roundQuantity((quantitiesByProduct.get(product.id) ?? 0) + baseQuantity));
                    }
                    preparedItems.push({
                        product,
                        quantity: line.quantity,
                        baseQuantity,
                        unitLabel,
                        unitPrice,
                        subtotal: calculateLineTotal(unitPrice, line.quantity),
                    });
                }
                const saleRepository = manager.getRepository(Sale);
                const sale = await saleRepository.save(saleRepository.create({
                    idempotencyKey: input.idempotencyKey,
                    ...(company
                        ? {
                            companyId: company.companyId,
                            employeeMembershipId: company.membershipId,
                        }
                        : {}),
                    reference: createReference('VNT'),
                    employeeId: actor.id,
                    customerName: input.customerName?.trim() || null,
                    paymentMethod: input.paymentMethod,
                    status: input.paymentMethod === PaymentMethod.CREDIT
                        ? SaleStatus.PENDING
                        : SaleStatus.PAID,
                    total: sumMoney(preparedItems.map((item) => item.subtotal)),
                }));
                const itemRepository = manager.getRepository(SaleItem);
                await itemRepository.save(preparedItems.map(({ product, quantity, baseQuantity, unitLabel, unitPrice, subtotal }) => itemRepository.create({
                    companyId: company?.companyId ?? null,
                    saleId: sale.id,
                    productId: product.id,
                    productName: product.name,
                    quantity,
                    baseQuantity,
                    unitLabel,
                    unitPrice,
                    unitCost: product.isStockTracked
                        ? calculateUnitCost(calculateLineTotal(product.averageCost ?? '0.00', baseQuantity), quantity)
                        : null,
                    subtotal,
                })));
                if (quantitiesByProduct.size) {
                    await applyStockOperation(manager, actor, company, {
                        type: 'SALE',
                        locationId: await defaultStockLocationId(manager, company),
                        sourceType: 'SALE',
                        sourceId: sale.id,
                        sourceReference: sale.reference,
                        lines: [...quantitiesByProduct].map(([productId, baseQuantity]) => ({
                            productId,
                            quantityChange: -baseQuantity,
                        })),
                    });
                }
                if (input.paymentMethod === PaymentMethod.CASH) {
                    await this.cash.recordCashPayment(manager, {
                        type: 'SALE',
                        amount: sale.total,
                        reference: sale.reference,
                        actorId: actor.id,
                        saleId: sale.id,
                    }, company);
                }
                const createdSale = await saleRepository.findOneOrFail({
                    where: {
                        id: sale.id,
                        companyId: company?.companyId ?? IsNull(),
                    },
                    relations: { employee: true, items: { product: true } },
                });
                return !hasPermission(actor.role, company, PermissionCode.salesCostsRead)
                    ? this.hideUnitCosts(createdSale)
                    : createdSale;
            });
        }
        catch (error) {
            const driverError = error instanceof QueryFailedError
                ? error.driverError
                : undefined;
            if (driverError?.code === '23505' &&
                [
                    'sales_company_idempotency_key_unique',
                    'sales_legacy_idempotency_key_unique',
                    'sales_idempotency_key_unique',
                ].includes(driverError.constraint ?? '')) {
                const existing = await this.sales.findOne({
                    where: {
                        idempotencyKey: input.idempotencyKey,
                        companyId: company?.companyId ?? IsNull(),
                    },
                    relations: { employee: true, items: { product: true } },
                });
                if (!existing)
                    throw error;
                if (existing.employeeId !== actor.id) {
                    throw new ConflictException('Cette clé de transaction a déjà été utilisée.');
                }
                return !hasPermission(actor.role, company, PermissionCode.salesCostsRead)
                    ? this.hideUnitCosts(existing)
                    : existing;
            }
            throw error;
        }
    }
    async findOne(id, actor, company) {
        const sale = await this.sales.findOne({
            where: { id, companyId: company?.companyId ?? IsNull() },
            relations: {
                employee: true,
                items: { product: true },
                refunds: { refundedBy: true },
            },
        });
        if (!sale)
            throw new NotFoundException('Vente introuvable.');
        if (!hasPermission(actor.role, company, PermissionCode.salesReadAll) &&
            sale.employeeId !== actor.id) {
            throw new ForbiddenException('Vous ne pouvez consulter que vos propres ventes.');
        }
        return hasPermission(actor.role, company, PermissionCode.salesCostsRead)
            ? sale
            : this.hideUnitCosts(sale);
    }
    async collectPayment(id, input, actor, company) {
        if (!hasPermission(actor.role, company, PermissionCode.salesPaymentCollect)) {
            throw new ForbiddenException('Permission insuffisante pour encaisser la vente.');
        }
        return this.dataSource.transaction(async (manager) => {
            const sales = manager.getRepository(Sale);
            const sale = await sales.findOne({
                where: { id, companyId: company?.companyId ?? IsNull() },
                lock: { mode: 'pessimistic_write' },
            });
            if (!sale)
                throw new NotFoundException('Vente introuvable.');
            if (!hasPermission(actor.role, company, PermissionCode.salesReadAll) &&
                sale.employeeId !== actor.id) {
                throw new ForbiddenException('Vous ne pouvez encaisser que vos propres ventes.');
            }
            if (sale.status !== SaleStatus.PENDING) {
                throw new BadRequestException('Cette vente n’est pas en attente de paiement.');
            }
            sale.paymentMethod = input.paymentMethod;
            sale.status = SaleStatus.PAID;
            await sales.save(sale);
            if (input.paymentMethod === PaymentMethod.CASH) {
                await this.cash.recordCashPayment(manager, {
                    type: 'SALE',
                    amount: sale.total,
                    reference: sale.reference,
                    actorId: actor.id,
                    saleId: sale.id,
                }, company);
            }
            const updatedSale = await sales.findOneOrFail({
                where: { id, companyId: company?.companyId ?? IsNull() },
                relations: { employee: true, items: { product: true } },
            });
            return !hasPermission(actor.role, company, PermissionCode.salesCostsRead)
                ? this.hideUnitCosts(updatedSale)
                : updatedSale;
        });
    }
    async refund(id, input, actor, company) {
        if (!hasPermission(actor.role, company, PermissionCode.salesRefund)) {
            throw new ForbiddenException('Permission insuffisante pour rembourser la vente.');
        }
        return this.dataSource.transaction(async (manager) => {
            const sales = manager.getRepository(Sale);
            const sale = await sales.findOne({
                where: { id, companyId: company?.companyId ?? IsNull() },
                lock: { mode: 'pessimistic_write' },
            });
            if (!sale)
                throw new NotFoundException('Vente introuvable.');
            sale.items = await manager.getRepository(SaleItem).find({
                where: {
                    saleId: sale.id,
                    companyId: company?.companyId ?? IsNull(),
                },
            });
            if (sale.status !== SaleStatus.PAID) {
                throw new BadRequestException('Seule une vente payée peut être remboursée.');
            }
            sale.status = SaleStatus.REFUNDED;
            await sales.save(sale);
            await manager.save(SaleRefund, manager.create(SaleRefund, {
                ...(company
                    ? {
                        companyId: company.companyId,
                        refundedByMembershipId: company.membershipId,
                    }
                    : {}),
                saleId: sale.id,
                amount: sale.total,
                paymentMethod: sale.paymentMethod,
                reason: input.reason,
                refundedById: actor.id,
            }));
            if (sale.paymentMethod === PaymentMethod.CASH) {
                await this.cash.recordCashRefund(manager, sale.total, sale.reference, actor.id, 'Remboursement de vente', company, sale.id);
            }
            return sales.findOneOrFail({
                where: { id, companyId: company?.companyId ?? IsNull() },
                relations: { employee: true, items: { product: true }, refunds: true },
            });
        });
    }
    hideUnitCosts(sale) {
        for (const item of sale.items) {
            item.unitCost = null;
            if (item.product)
                item.product.averageCost = null;
        }
        return sale;
    }
};
SalesService = __decorate([
    Injectable(),
    __param(0, InjectRepository(Sale)),
    __metadata("design:paramtypes", [Repository,
        DataSource,
        CashService])
], SalesService);
export { SalesService };
//# sourceMappingURL=sales.service.js.map