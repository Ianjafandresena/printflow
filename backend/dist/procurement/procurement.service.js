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
import { BadRequestException, ConflictException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, QueryFailedError, Repository, } from 'typeorm';
import { calculateLineTotal, calculateUnitCost, fromMinorUnits, roundQuantity, sumMoney, toMinorUnits, } from '../common/utils/money.js';
import { createReference } from '../common/utils/references.js';
import { PRODUCT_UNIT_LABELS } from '../products/product-unit.js';
import { SupplierCatalogItem } from '../suppliers/entities/supplier-catalog-item.entity.js';
import { CashMovement } from '../cash/entities/cash-movement.entity.js';
import { CashSession } from '../cash/entities/cash-session.entity.js';
import { PurchaseOrderItem } from './entities/purchase-order-item.entity.js';
import { PurchaseOrder } from './entities/purchase-order.entity.js';
import { PurchaseReceiptItem } from './entities/purchase-receipt-item.entity.js';
import { PurchaseReceipt } from './entities/purchase-receipt.entity.js';
import { SupplierInvoice } from './entities/supplier-invoice.entity.js';
import { SupplierPayment } from './entities/supplier-payment.entity.js';
import { PurchaseOrderStatus } from './purchase-order-status.enum.js';
import { PurchaseReceiptStatus } from './purchase-receipt-status.enum.js';
import { SupplierInvoiceStatus } from './supplier-invoice-status.enum.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { hasPermission } from '../rbac/legacy-permissions.js';
import { applyStockOperation, defaultStockLocationId } from '../stock/stock-engine.js';
import { StockOperation } from '../stock/entities/stock-operation.entity.js';
const ORDER_RELATIONS = {
    supplier: true,
    createdBy: true,
    items: { product: true, catalogItem: true },
    receipts: { receivedBy: true, items: true },
    invoices: { createdBy: true, payments: { createdBy: true } },
};
function companyScope(company) {
    return { companyId: company?.companyId ?? IsNull() };
}
let ProcurementService = class ProcurementService {
    orders;
    dataSource;
    constructor(orders, dataSource) {
        this.orders = orders;
        this.dataSource = dataSource;
    }
    findAll(company) {
        return this.orders.find({
            where: companyScope(company),
            relations: ORDER_RELATIONS,
            order: { createdAt: 'DESC' },
            take: 100,
        });
    }
    create(input, actor, company) {
        return this.dataSource.transaction((manager) => this.createOrder(manager, input, actor, company));
    }
    createBatch(input, actor, company) {
        const supplierIds = input.groups.map((group) => group.supplierId);
        if (new Set(supplierIds).size !== supplierIds.length) {
            throw new BadRequestException('Chaque fournisseur doit apparaître une seule fois dans le regroupement.');
        }
        return this.dataSource.transaction(async (manager) => {
            const orders = [];
            for (const group of input.groups) {
                orders.push(await this.createOrder(manager, group, actor, company));
            }
            return orders;
        });
    }
    async createOrder(manager, input, actor, company, existingOrder) {
        const catalogRepository = manager.getRepository(SupplierCatalogItem);
        const orderRepository = manager.getRepository(PurchaseOrder);
        const orderItemRepository = manager.getRepository(PurchaseOrderItem);
        const consolidated = new Map();
        for (const line of input.items) {
            const unitType = line.unitType ?? 'BASE';
            const key = `${line.catalogItemId}:${unitType}:${line.unitPrice ?? ''}`;
            const existing = consolidated.get(key);
            consolidated.set(key, {
                catalogItemId: line.catalogItemId,
                unitType,
                quantity: roundQuantity((existing?.quantity ?? 0) + line.quantity),
                unitPrice: line.unitPrice,
            });
        }
        const preparedItems = [];
        for (const { catalogItemId, unitType, quantity, unitPrice: unitPriceOverride, } of [...consolidated.values()].sort((left, right) => left.catalogItemId.localeCompare(right.catalogItemId) ||
            left.unitType.localeCompare(right.unitType))) {
            const catalog = await catalogRepository.findOne({
                where: {
                    id: catalogItemId,
                    supplierId: input.supplierId,
                    ...companyScope(company),
                },
                relations: { product: true, supplier: true },
            });
            if (!catalog || !catalog.supplier.isActive || !catalog.product.isActive) {
                throw new NotFoundException('Un article sélectionné n’est plus disponible au catalogue.');
            }
            const alreadyInDraft = existingOrder?.items?.some((item) => item.catalogItemId === catalog.id && item.unitType === unitType);
            if (catalog.availabilityStatus === 'OUT_OF_STOCK' &&
                !alreadyInDraft) {
                throw new BadRequestException(`${catalog.product.name} est indiqué en rupture chez ce fournisseur.`);
            }
            const isPackage = unitType === 'PACK';
            if (isPackage &&
                (!catalog.packageName || !catalog.packageQuantity || !catalog.packagePrice)) {
                throw new BadRequestException(`Le conditionnement de ${catalog.product.name} n’est pas disponible.`);
            }
            if (!isPackage && !catalog.unitPrice) {
                throw new BadRequestException(`Aucun prix par unité de base n’est défini pour ${catalog.product.name}.`);
            }
            if (isPackage && !Number.isInteger(quantity)) {
                throw new BadRequestException(`Le nombre de conditionnements pour ${catalog.product.name} doit être entier.`);
            }
            const baseQuantity = roundQuantity(quantity * (isPackage ? catalog.packageQuantity : 1));
            if (baseQuantity > 100000000) {
                throw new BadRequestException(`La quantité demandée pour ${catalog.product.name} dépasse la limite autorisée.`);
            }
            if (catalog.minimumOrderQuantity !== null &&
                baseQuantity < catalog.minimumOrderQuantity) {
                throw new BadRequestException(`La quantité de ${catalog.product.name} est inférieure au minimum fournisseur (${catalog.minimumOrderQuantity}).`);
            }
            if (catalog.availabilityStatus === 'AVAILABLE' &&
                catalog.availableQuantity !== null &&
                baseQuantity > catalog.availableQuantity) {
                throw new BadRequestException(`La quantité disponible de ${catalog.product.name} est insuffisante chez ce fournisseur.`);
            }
            const unitPrice = unitPriceOverride?.toFixed(2) ??
                (isPackage ? catalog.packagePrice : catalog.unitPrice);
            preparedItems.push({
                catalog,
                quantity,
                baseQuantity,
                unitLabel: isPackage
                    ? catalog.packageName
                    : PRODUCT_UNIT_LABELS[catalog.product.unitCode],
                unitType,
                unitPrice,
                subtotal: calculateLineTotal(unitPrice, quantity),
            });
        }
        const order = await orderRepository.save(existingOrder
            ? orderRepository.merge(existingOrder, {
                expectedDeliveryDate: input.expectedDeliveryDate ?? null,
                total: sumMoney(preparedItems.map((item) => item.subtotal)),
            })
            : orderRepository.create({
                reference: createReference('APP'),
                ...(company
                    ? {
                        companyId: company.companyId,
                        createdByMembershipId: company.membershipId,
                    }
                    : {}),
                supplierId: input.supplierId,
                createdById: actor.id,
                expectedDeliveryDate: input.expectedDeliveryDate ?? null,
                status: PurchaseOrderStatus.DRAFT,
                total: sumMoney(preparedItems.map((item) => item.subtotal)),
            }));
        if (existingOrder) {
            await orderItemRepository.delete({
                purchaseOrderId: order.id,
                ...companyScope(company),
            });
        }
        await orderItemRepository.save(preparedItems.map(({ catalog, quantity, baseQuantity, unitLabel, unitType, unitPrice, subtotal }) => orderItemRepository.create({
            ...(company ? { companyId: company.companyId } : {}),
            purchaseOrderId: order.id,
            catalogItemId: catalog.id,
            productId: catalog.productId,
            productName: catalog.product.name,
            quantity,
            baseQuantity,
            unitLabel,
            unitType,
            unitPrice,
            subtotal,
        })));
        return this.findOrder(order.id, orderRepository, company);
    }
    updateDraft(id, input, actor, company) {
        return this.dataSource.transaction(async (manager) => {
            const orders = manager.getRepository(PurchaseOrder);
            const order = await orders.findOne({
                where: { id, ...companyScope(company) },
                lock: { mode: 'pessimistic_write' },
            });
            if (!order)
                throw new NotFoundException('Commande introuvable.');
            if (order.status !== PurchaseOrderStatus.DRAFT) {
                throw new BadRequestException('Seul un brouillon peut être modifié.');
            }
            order.items = await manager.getRepository(PurchaseOrderItem).findBy({
                purchaseOrderId: id,
                ...companyScope(company),
            });
            return this.createOrder(manager, {
                supplierId: order.supplierId,
                expectedDeliveryDate: input.expectedDeliveryDate === undefined
                    ? order.expectedDeliveryDate
                    : input.expectedDeliveryDate,
                items: input.items,
            }, actor, company, order);
        });
    }
    async deleteDraft(id, company) {
        await this.dataSource.transaction(async (manager) => {
            const orders = manager.getRepository(PurchaseOrder);
            const order = await orders.findOne({
                where: { id, ...companyScope(company) },
                lock: { mode: 'pessimistic_write' },
            });
            if (!order)
                throw new NotFoundException('Commande introuvable.');
            if (order.status !== PurchaseOrderStatus.DRAFT) {
                throw new BadRequestException('Seul un brouillon peut être supprimé.');
            }
            await manager
                .getRepository(PurchaseOrderItem)
                .delete({
                purchaseOrderId: id,
                ...companyScope(company),
            });
            await orders.remove(order);
        });
    }
    updateStatus(id, input, actor, company) {
        return this.dataSource.transaction(async (manager) => {
            const orders = manager.getRepository(PurchaseOrder);
            const order = await orders.findOne({
                where: { id, ...companyScope(company) },
                lock: { mode: 'pessimistic_write' },
            });
            if (!order)
                throw new NotFoundException('Commande introuvable.');
            this.assertOrderOwner(order, actor, company);
            const [receipts, invoices] = await Promise.all([
                manager.getRepository(PurchaseReceipt).findBy({
                    purchaseOrderId: id,
                    ...companyScope(company),
                }),
                manager.getRepository(SupplierInvoice).findBy({
                    purchaseOrderId: id,
                    ...companyScope(company),
                }),
            ]);
            const allowed = {
                [PurchaseOrderStatus.DRAFT]: [
                    PurchaseOrderStatus.PENDING_VALIDATION,
                    PurchaseOrderStatus.CANCELLED,
                ],
                [PurchaseOrderStatus.PENDING_VALIDATION]: [
                    PurchaseOrderStatus.DRAFT,
                    PurchaseOrderStatus.VALIDATED,
                    PurchaseOrderStatus.CANCELLED,
                ],
                [PurchaseOrderStatus.VALIDATED]: [
                    PurchaseOrderStatus.SENT,
                    PurchaseOrderStatus.CANCELLED,
                ],
                [PurchaseOrderStatus.SENT]: [PurchaseOrderStatus.CANCELLED],
                [PurchaseOrderStatus.PARTIALLY_RECEIVED]: [],
                [PurchaseOrderStatus.RECEIVED]: [],
                [PurchaseOrderStatus.SUBMITTED]: [PurchaseOrderStatus.CONFIRMED, PurchaseOrderStatus.CANCELLED],
                [PurchaseOrderStatus.CONFIRMED]: [PurchaseOrderStatus.CANCELLED],
                [PurchaseOrderStatus.CANCELLED]: [],
            };
            if (!allowed[order.status]?.includes(input.status)) {
                throw new BadRequestException(`Transition de statut invalide : ${order.status} vers ${input.status}.`);
            }
            if (input.status === PurchaseOrderStatus.CANCELLED) {
                if (receipts.some((receipt) => receipt.status === PurchaseReceiptStatus.VALIDATED) ||
                    invoices.length > 0) {
                    throw new ConflictException('Une commande avec réception validée ou facture enregistrée ne peut pas être annulée.');
                }
            }
            order.status = input.status;
            await orders.save(order);
            return this.findOrder(order.id, orders, company);
        });
    }
    createReceipt(orderId, input, actor, company) {
        return this.dataSource.transaction(async (manager) => {
            const orders = manager.getRepository(PurchaseOrder);
            const order = await orders.findOne({
                where: {
                    id: orderId,
                    ...companyScope(company),
                },
                lock: { mode: 'pessimistic_write' },
            });
            if (!order)
                throw new NotFoundException('Commande introuvable.');
            if (![PurchaseOrderStatus.SENT, PurchaseOrderStatus.PARTIALLY_RECEIVED].includes(order.status)) {
                throw new BadRequestException('Seule une commande envoyée peut faire l’objet d’une réception.');
            }
            if (input.items.some((line) => line.acceptedQuantity + line.rejectedQuantity <= 0)) {
                throw new BadRequestException('Chaque ligne de réception doit avoir une quantité acceptée ou refusée.');
            }
            const itemIds = new Set(input.items.map((line) => line.purchaseOrderItemId));
            if (itemIds.size !== input.items.length) {
                throw new BadRequestException('Un article ne peut apparaître qu’une seule fois dans une réception.');
            }
            const orderItems = new Map((await manager.getRepository(PurchaseOrderItem).findBy({
                purchaseOrderId: order.id,
                ...companyScope(company),
            })).map((item) => [item.id, item]));
            if (input.items.some((line) => !orderItems.has(line.purchaseOrderItemId))) {
                throw new BadRequestException('La réception contient un article qui ne figure pas sur la commande.');
            }
            const receiptRepository = manager.getRepository(PurchaseReceipt);
            const receipt = await receiptRepository.save(receiptRepository.create({
                reference: createReference('REC'),
                ...(company
                    ? {
                        companyId: company.companyId,
                        receivedByMembershipId: company.membershipId,
                    }
                    : {}),
                purchaseOrderId: order.id,
                receivedById: actor.id,
                status: PurchaseReceiptStatus.DRAFT,
                receivedAt: input.receivedAt ? new Date(input.receivedAt) : new Date(),
                deliveryNote: input.deliveryNote?.trim() || null,
                observations: input.observations?.trim() || null,
                excessAuthorized: input.excessAuthorized ?? false,
            }));
            await manager.getRepository(PurchaseReceiptItem).save(input.items.map((line) => {
                const item = orderItems.get(line.purchaseOrderItemId);
                return manager.create(PurchaseReceiptItem, {
                    ...(company
                        ? {
                            companyId: company.companyId,
                            purchaseOrderId: order.id,
                        }
                        : { purchaseOrderId: order.id }),
                    purchaseReceiptId: receipt.id,
                    purchaseOrderItemId: item.id,
                    productId: item.productId,
                    productName: item.productName,
                    acceptedQuantity: roundQuantity(line.acceptedQuantity),
                    rejectedQuantity: roundQuantity(line.rejectedQuantity),
                    observations: line.observations?.trim() || null,
                });
            }));
            return receiptRepository.findOneOrFail({
                where: {
                    id: receipt.id,
                    ...companyScope(company),
                },
                relations: { receivedBy: true, items: true },
            });
        });
    }
    updateReceiptStatus(orderId, receiptId, status, actor, company) {
        return this.dataSource.transaction(async (manager) => {
            const orders = manager.getRepository(PurchaseOrder);
            const order = await orders.findOne({
                where: {
                    id: orderId,
                    ...companyScope(company),
                },
                lock: { mode: 'pessimistic_write' },
            });
            if (!order)
                throw new NotFoundException('Commande introuvable.');
            this.assertOrderOwner(order, actor, company);
            const receipts = manager.getRepository(PurchaseReceipt);
            const receipt = await receipts.findOne({
                where: {
                    id: receiptId,
                    purchaseOrderId: orderId,
                    ...companyScope(company),
                },
                lock: { mode: 'pessimistic_write' },
            });
            if (!receipt)
                throw new NotFoundException('Réception introuvable.');
            receipt.items = await manager.getRepository(PurchaseReceiptItem).findBy({
                purchaseReceiptId: receipt.id,
                ...companyScope(company),
            });
            order.items = await manager.getRepository(PurchaseOrderItem).findBy({
                purchaseOrderId: order.id,
                ...companyScope(company),
            });
            if (receipt.status === status)
                return receipt;
            if (receipt.status === PurchaseReceiptStatus.CANCELLED ||
                (receipt.status === PurchaseReceiptStatus.VALIDATED &&
                    status !== PurchaseReceiptStatus.CANCELLED)) {
                throw new BadRequestException('Transition de statut de réception invalide.');
            }
            if (status === PurchaseReceiptStatus.VALIDATED) {
                if (![PurchaseOrderStatus.SENT, PurchaseOrderStatus.PARTIALLY_RECEIVED].includes(order.status)) {
                    throw new BadRequestException('Cette commande ne peut plus être réceptionnée.');
                }
                await this.applyAcceptedReceiptStock(manager, order, receipt, actor, company);
                receipt.status = PurchaseReceiptStatus.VALIDATED;
                receipt.validatedAt = new Date();
                await receipts.save(receipt);
            }
            else {
                if (receipt.status === PurchaseReceiptStatus.VALIDATED) {
                    const validatedInvoices = await manager
                        .getRepository(SupplierInvoice)
                        .findBy({
                        purchaseOrderId: order.id,
                        status: SupplierInvoiceStatus.VALIDATED,
                        ...companyScope(company),
                    });
                    if (validatedInvoices.length) {
                        throw new ConflictException('Cette réception est liée à une facture validée; traitez d’abord la facture avant toute annulation.');
                    }
                    await this.reverseAcceptedReceiptStock(manager, receipt, actor, company);
                }
                receipt.status = PurchaseReceiptStatus.CANCELLED;
                await receipts.save(receipt);
            }
            await this.refreshOrderReceiptStatus(manager, order, company);
            return receipts.findOneOrFail({
                where: {
                    id: receipt.id,
                    ...companyScope(company),
                },
                relations: { receivedBy: true, items: true },
            });
        });
    }
    createInvoice(orderId, input, actor, company) {
        return this.dataSource
            .transaction(async (manager) => {
            const orders = manager.getRepository(PurchaseOrder);
            const order = await orders.findOne({
                where: {
                    id: orderId,
                    ...companyScope(company),
                },
                lock: { mode: 'pessimistic_write' },
            });
            if (!order)
                throw new NotFoundException('Commande introuvable.');
            if ([PurchaseOrderStatus.DRAFT, PurchaseOrderStatus.CANCELLED].includes(order.status)) {
                throw new BadRequestException('Une facture ne peut être rattachée qu’à une commande engagée.');
            }
            const invoices = manager.getRepository(SupplierInvoice);
            return invoices.save(invoices.create({
                ...(company
                    ? {
                        companyId: company.companyId,
                        createdByMembershipId: company.membershipId,
                    }
                    : {}),
                purchaseOrderId: order.id,
                supplierId: order.supplierId,
                invoiceNumber: input.invoiceNumber,
                total: input.total.toFixed(2),
                status: SupplierInvoiceStatus.TO_VERIFY,
                invoiceDate: input.invoiceDate ?? null,
                dueDate: input.dueDate ?? null,
                observations: input.observations?.trim() || null,
                createdById: actor.id,
            }));
        })
            .catch((error) => {
            if (error instanceof QueryFailedError &&
                error.driverError.code === '23505') {
                throw new ConflictException('Ce numéro de facture existe déjà pour ce fournisseur.');
            }
            throw error;
        });
    }
    updateInvoiceStatus(invoiceId, input, company) {
        return this.dataSource.transaction(async (manager) => {
            const invoices = manager.getRepository(SupplierInvoice);
            const invoice = await invoices.findOne({
                where: {
                    id: invoiceId,
                    ...companyScope(company),
                },
                lock: { mode: 'pessimistic_write' },
            });
            if (!invoice)
                throw new NotFoundException('Facture fournisseur introuvable.');
            if (invoice.status === input.status)
                return invoice;
            if (invoice.status === SupplierInvoiceStatus.DISPUTED && input.status === SupplierInvoiceStatus.DISPUTED) {
                return invoice;
            }
            if (invoice.status === SupplierInvoiceStatus.VALIDATED) {
                throw new BadRequestException('Une facture validée ne peut plus être contestée ni modifiée.');
            }
            if (input.status === SupplierInvoiceStatus.VALIDATED) {
                const order = await manager.getRepository(PurchaseOrder).findOne({
                    where: {
                        id: invoice.purchaseOrderId,
                        ...companyScope(company),
                    },
                    lock: { mode: 'pessimistic_write' },
                });
                if (!order)
                    throw new NotFoundException('Commande introuvable.');
                await this.assertInvoiceMatchesAcceptedGoods(manager, invoice, company);
            }
            invoice.status = input.status;
            return invoices.save(invoice);
        });
    }
    createPayment(invoiceId, input, actor, company) {
        return this.dataSource.transaction(async (manager) => {
            const invoices = manager.getRepository(SupplierInvoice);
            const invoice = await invoices.findOne({
                where: {
                    id: invoiceId,
                    ...companyScope(company),
                },
                lock: { mode: 'pessimistic_write' },
            });
            if (!invoice)
                throw new NotFoundException('Facture fournisseur introuvable.');
            if (invoice.status !== SupplierInvoiceStatus.VALIDATED) {
                throw new BadRequestException('Seule une facture validée peut recevoir un paiement.');
            }
            const invoicePayments = await manager
                .getRepository(SupplierPayment)
                .findBy({
                supplierInvoiceId: invoice.id,
                ...companyScope(company),
            });
            const paidMinor = invoicePayments.reduce((sum, payment) => sum + toMinorUnits(payment.amount), 0n);
            const remainingMinor = toMinorUnits(invoice.total) - paidMinor;
            const amountMinor = toMinorUnits(input.amount.toFixed(2));
            if (amountMinor > remainingMinor) {
                throw new BadRequestException(`Le paiement dépasse le solde de ${fromMinorUnits(remainingMinor)}.`);
            }
            const payments = manager.getRepository(SupplierPayment);
            const payment = await payments.save(payments.create({
                ...(company
                    ? {
                        companyId: company.companyId,
                        createdByMembershipId: company.membershipId,
                    }
                    : {}),
                supplierInvoiceId: invoice.id,
                amount: input.amount.toFixed(2),
                paymentMethod: input.paymentMethod,
                paidAt: input.paidAt ? new Date(input.paidAt) : new Date(),
                reference: input.reference?.trim() || null,
                observations: input.observations?.trim() || null,
                createdById: actor.id,
            }));
            if (input.paymentMethod === 'CASH') {
                const session = await manager.getRepository(CashSession).findOne({
                    where: {
                        closedAt: IsNull(),
                        ...companyScope(company),
                    },
                    lock: { mode: 'pessimistic_write' },
                });
                if (!session) {
                    throw new BadRequestException('Ouvrez la caisse avant d’enregistrer un règlement fournisseur en espèces.');
                }
                const totalsQuery = manager
                    .getRepository(CashMovement)
                    .createQueryBuilder('movement')
                    .select("COALESCE(SUM(CASE WHEN movement.direction = 'IN' THEN movement.amount ELSE 0 END), 0)", 'incoming')
                    .addSelect("COALESCE(SUM(CASE WHEN movement.direction = 'OUT' THEN movement.amount ELSE 0 END), 0)", 'outgoing')
                    .where('movement.sessionId = :sessionId', { sessionId: session.id });
                if (company) {
                    totalsQuery.andWhere('movement.companyId = :companyId', {
                        companyId: company.companyId,
                    });
                }
                else {
                    totalsQuery.andWhere('movement.companyId IS NULL');
                }
                const totals = await totalsQuery.getRawOne();
                const cashBalance = toMinorUnits(session.openingBalance) +
                    toMinorUnits(totals?.incoming ?? '0.00') -
                    toMinorUnits(totals?.outgoing ?? '0.00');
                if (cashBalance < amountMinor) {
                    throw new BadRequestException('Le règlement dépasse le solde théorique disponible en caisse.');
                }
                await manager.getRepository(CashMovement).save(manager.create(CashMovement, {
                    ...(company
                        ? {
                            companyId: company.companyId,
                            createdByMembershipId: company.membershipId,
                        }
                        : {}),
                    sessionId: session.id,
                    type: 'SUPPLIER_PAYMENT',
                    direction: 'OUT',
                    amount: input.amount.toFixed(2),
                    reference: payment.id,
                    sourceSupplierPaymentId: payment.id,
                    reason: `Règlement facture fournisseur ${invoice.invoiceNumber}`,
                    createdById: actor.id,
                }));
            }
            return payment;
        });
    }
    async applyAcceptedReceiptStock(manager, order, receipt, actor, company) {
        const receiptItems = [...receipt.items].sort((a, b) => a.productId.localeCompare(b.productId));
        const orderItems = new Map(order.items.map((item) => [item.id, item]));
        const lines = [];
        for (const received of receiptItems) {
            const orderItem = orderItems.get(received.purchaseOrderItemId);
            if (!orderItem)
                throw new NotFoundException('Article de commande introuvable.');
            const acceptedPreviously = await this.getAcceptedQuantity(manager, orderItem.id, company);
            if (acceptedPreviously + received.acceptedQuantity > orderItem.baseQuantity &&
                !receipt.excessAuthorized) {
                throw new BadRequestException(`La quantité acceptée de ${received.productName} dépasse le restant à recevoir. Autorisez explicitement l’excédent pour continuer.`);
            }
            if (received.acceptedQuantity <= 0)
                continue;
            const unitCost = calculateUnitCost(orderItem.subtotal, orderItem.baseQuantity);
            lines.push({
                productId: received.productId,
                quantityChange: received.acceptedQuantity,
                unitCost,
            });
        }
        if (lines.length) {
            await applyStockOperation(manager, actor, company, {
                type: 'RECEIPT',
                locationId: await defaultStockLocationId(manager, company),
                sourceType: 'PURCHASE_RECEIPT',
                sourceId: receipt.id,
                sourceReference: receipt.reference,
                lines,
            });
        }
    }
    async reverseAcceptedReceiptStock(manager, receipt, actor, company) {
        const orderItems = manager.getRepository(PurchaseOrderItem);
        const lines = [];
        for (const received of [...receipt.items].sort((a, b) => a.productId.localeCompare(b.productId))) {
            if (received.acceptedQuantity <= 0)
                continue;
            const orderItem = await orderItems.findOneBy({
                id: received.purchaseOrderItemId,
                ...companyScope(company),
            });
            if (!orderItem)
                throw new NotFoundException('Article de commande introuvable.');
            const unitCost = calculateUnitCost(orderItem.subtotal, orderItem.baseQuantity);
            lines.push({
                productId: received.productId,
                quantityChange: -received.acceptedQuantity,
                unitCost,
            });
        }
        if (lines.length) {
            const operations = manager.getRepository(StockOperation);
            const originalOperation = await operations.findOne({
                where: {
                    ...companyScope(company),
                    type: 'RECEIPT',
                    sourceType: 'PURCHASE_RECEIPT',
                    sourceId: receipt.id,
                },
                lock: { mode: 'pessimistic_write' },
            });
            await applyStockOperation(manager, actor, company, {
                type: 'RECEIPT',
                locationId: await defaultStockLocationId(manager, company),
                sourceType: 'PURCHASE_RECEIPT_REVERSAL',
                sourceId: receipt.id,
                sourceReference: receipt.reference,
                reason: 'Annulation contrôlée de réception',
                sourceOperationId: originalOperation?.id ?? null,
                lines,
            });
            if (originalOperation) {
                originalOperation.status = 'REVERSED';
                await operations.save(originalOperation);
            }
        }
    }
    async refreshOrderReceiptStatus(manager, order, company) {
        const receipts = await manager.getRepository(PurchaseReceipt).find({
            where: {
                purchaseOrderId: order.id,
                status: PurchaseReceiptStatus.VALIDATED,
                ...companyScope(company),
            },
            relations: { items: true },
        });
        const acceptedByItem = new Map();
        for (const receipt of receipts) {
            for (const item of receipt.items) {
                acceptedByItem.set(item.purchaseOrderItemId, roundQuantity((acceptedByItem.get(item.purchaseOrderItemId) ?? 0) +
                    item.acceptedQuantity));
            }
        }
        const anyAccepted = [...acceptedByItem.values()].some((quantity) => quantity > 0);
        const complete = order.items.every((item) => (acceptedByItem.get(item.id) ?? 0) >= item.baseQuantity);
        order.status = complete
            ? PurchaseOrderStatus.RECEIVED
            : anyAccepted
                ? PurchaseOrderStatus.PARTIALLY_RECEIVED
                : PurchaseOrderStatus.SENT;
        await manager.getRepository(PurchaseOrder).save(order);
    }
    async getAcceptedQuantity(manager, orderItemId, company) {
        const query = manager
            .getRepository(PurchaseReceiptItem)
            .createQueryBuilder('line')
            .innerJoin('line.receipt', 'receipt')
            .select('COALESCE(SUM(line.acceptedQuantity), 0)', 'quantity')
            .where('line.purchaseOrderItemId = :orderItemId', { orderItemId })
            .andWhere('receipt.status = :status', {
            status: PurchaseReceiptStatus.VALIDATED,
        });
        if (company) {
            query.andWhere('receipt.companyId = :companyId', {
                companyId: company.companyId,
            });
        }
        else {
            query.andWhere('receipt.companyId IS NULL');
        }
        const result = await query.getRawOne();
        return roundQuantity(Number(result?.quantity ?? 0));
    }
    async assertInvoiceMatchesAcceptedGoods(manager, invoice, company) {
        const receiptItems = await manager.getRepository(PurchaseReceiptItem).find({
            where: {
                receipt: {
                    purchaseOrderId: invoice.purchaseOrderId,
                    status: PurchaseReceiptStatus.VALIDATED,
                    ...companyScope(company),
                },
                ...companyScope(company),
            },
            relations: { purchaseOrderItem: true },
        });
        const acceptedValue = sumMoney(receiptItems
            .filter((line) => line.acceptedQuantity > 0)
            .map((line) => calculateLineTotal(calculateUnitCost(line.purchaseOrderItem.subtotal, line.purchaseOrderItem.baseQuantity), line.acceptedQuantity)));
        const otherValidatedQuery = manager
            .getRepository(SupplierInvoice)
            .createQueryBuilder('invoice')
            .select('COALESCE(SUM(invoice.total), 0)', 'total')
            .where('invoice.purchaseOrderId = :orderId', {
            orderId: invoice.purchaseOrderId,
        })
            .andWhere('invoice.status = :status', {
            status: SupplierInvoiceStatus.VALIDATED,
        })
            .andWhere('invoice.id != :invoiceId', { invoiceId: invoice.id });
        if (company) {
            otherValidatedQuery.andWhere('invoice.companyId = :companyId', {
                companyId: company.companyId,
            });
        }
        else {
            otherValidatedQuery.andWhere('invoice.companyId IS NULL');
        }
        const otherValidatedTotal = await otherValidatedQuery.getRawOne();
        const invoicedMinor = toMinorUnits(invoice.total) +
            toMinorUnits(String(otherValidatedTotal?.total ?? '0.00'));
        if (invoicedMinor > toMinorUnits(acceptedValue)) {
            throw new ConflictException(`Le total des factures dépasse la valeur des marchandises acceptées (${acceptedValue}).`);
        }
    }
    assertOrderOwner(order, actor, company) {
        if (!hasPermission(actor.role, company, PermissionCode.procurementOrdersManageAny) &&
            order.createdById !== actor.id) {
            throw new BadRequestException('Un responsable ne peut modifier que ses propres commandes.');
        }
    }
    findOrder(id, repository, company) {
        return repository.findOneOrFail({
            where: { id, ...companyScope(company) },
            relations: ORDER_RELATIONS,
        });
    }
};
ProcurementService = __decorate([
    Injectable(),
    __param(0, InjectRepository(PurchaseOrder)),
    __metadata("design:paramtypes", [Repository,
        DataSource])
], ProcurementService);
export { ProcurementService };
//# sourceMappingURL=procurement.service.js.map