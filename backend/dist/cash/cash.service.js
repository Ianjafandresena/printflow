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
import { fromMinorUnits, toMinorUnits } from '../common/utils/money.js';
import { PrintingJob } from '../printing/entities/printing-job.entity.js';
import { PrintingRefund } from '../printing/entities/printing-refund.entity.js';
import { SaleRefund } from '../sales/entities/sale-refund.entity.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { SaleStatus } from '../sales/sale-status.enum.js';
import { CashMovement } from './entities/cash-movement.entity.js';
import { CashSession } from './entities/cash-session.entity.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { hasPermission } from '../rbac/legacy-permissions.js';
let CashService = class CashService {
    sessions;
    movements;
    sales;
    printingJobs;
    refunds;
    printingRefunds;
    dataSource;
    constructor(sessions, movements, sales, printingJobs, refunds, printingRefunds, dataSource) {
        this.sessions = sessions;
        this.movements = movements;
        this.sales = sales;
        this.printingJobs = printingJobs;
        this.refunds = refunds;
        this.printingRefunds = printingRefunds;
        this.dataSource = dataSource;
    }
    async current(company) {
        const session = await this.sessions.findOne({
            where: {
                closedAt: IsNull(),
                companyId: company?.companyId ?? IsNull(),
            },
            relations: { openedBy: true },
        });
        if (!session)
            return { session: null, theoreticalBalance: null, movements: [] };
        const movements = await this.movements.find({
            where: {
                sessionId: session.id,
                ...(company ? { companyId: company.companyId } : {}),
            },
            relations: { createdBy: true },
            order: { createdAt: 'DESC' },
            take: 100,
        });
        return {
            session,
            theoreticalBalance: await this.calculateBalance(session, this.dataSource.manager),
            movements,
        };
    }
    async open(input, actor, company) {
        if (!hasPermission(actor.role, company, PermissionCode.cashSessionOpen)) {
            throw new ForbiddenException('Permission insuffisante pour ouvrir la caisse.');
        }
        try {
            return await this.dataSource.transaction(async (manager) => {
                const existing = await manager.findOne(CashSession, {
                    where: {
                        closedAt: IsNull(),
                        companyId: company?.companyId ?? IsNull(),
                    },
                    lock: { mode: 'pessimistic_write' },
                });
                if (existing)
                    throw new ConflictException('Une caisse est déjà ouverte.');
                return manager.save(CashSession, manager.create(CashSession, {
                    ...(company
                        ? {
                            companyId: company.companyId,
                            openedByMembershipId: company.membershipId,
                        }
                        : {}),
                    openingBalance: input.openingBalance.toFixed(2),
                    openedById: actor.id,
                }));
            });
        }
        catch (error) {
            if (error instanceof QueryFailedError &&
                error.driverError.code === '23505') {
                throw new ConflictException('Une caisse est déjà ouverte.');
            }
            throw error;
        }
    }
    async close(input, actor, company) {
        if (!hasPermission(actor.role, company, PermissionCode.cashSessionClose)) {
            throw new ForbiddenException('Permission insuffisante pour fermer la caisse.');
        }
        return this.dataSource.transaction(async (manager) => {
            const session = await manager.findOne(CashSession, {
                where: {
                    closedAt: IsNull(),
                    companyId: company?.companyId ?? IsNull(),
                },
                lock: { mode: 'pessimistic_write' },
            });
            if (!session)
                throw new NotFoundException('Aucune caisse n’est ouverte.');
            const expected = await this.calculateBalance(session, manager);
            const counted = input.countedBalance.toFixed(2);
            session.closedById = actor.id;
            if (company)
                session.closedByMembershipId = company.membershipId;
            session.closedAt = new Date();
            session.expectedBalance = expected;
            session.countedBalance = counted;
            session.difference = fromMinorUnits(toMinorUnits(counted) - toMinorUnits(expected));
            return manager.save(session);
        });
    }
    async createManualMovement(input, actor, company) {
        if (!hasPermission(actor.role, company, PermissionCode.cashMovementsCreate)) {
            throw new ForbiddenException('Permission insuffisante pour ajuster la caisse.');
        }
        return this.dataSource.transaction(async (manager) => {
            const session = await this.findOpenSession(manager, true, company?.companyId);
            if (!session)
                throw new NotFoundException('Aucune caisse n’est ouverte.');
            if (input.direction === 'OUT') {
                const balance = await this.calculateBalance(session, manager);
                if (toMinorUnits(balance) < toMinorUnits(input.amount.toFixed(2))) {
                    throw new BadRequestException('Le retrait dépasse le solde théorique disponible en caisse.');
                }
            }
            return manager.save(CashMovement, manager.create(CashMovement, {
                ...(company
                    ? {
                        companyId: company.companyId,
                        createdByMembershipId: company.membershipId,
                    }
                    : {}),
                sessionId: session.id,
                type: 'ADJUSTMENT',
                direction: input.direction,
                amount: input.amount.toFixed(2),
                reason: input.reason,
                createdById: actor.id,
            }));
        });
    }
    findMovementHistory(companyId) {
        return this.movements.find({
            where: { companyId: companyId ?? IsNull() },
            relations: { session: true, createdBy: true },
            order: { createdAt: 'DESC' },
            take: 200,
        });
    }
    findRecentSessions(companyId) {
        return this.sessions.find({
            where: { companyId: companyId ?? IsNull() },
            relations: { openedBy: true, closedBy: true },
            order: { openedAt: 'DESC' },
            take: 100,
        });
    }
    async report(fromInput, toInput) {
        const { from, to } = this.parsePeriod(fromInput, toInput);
        const [sales, jobs, refunds, printingRefunds] = await Promise.all([
            this.sales
                .createQueryBuilder('sale')
                .select('sale.paymentMethod', 'method')
                .addSelect('SUM(sale.total)', 'amount')
                .where('sale.createdAt >= :from AND sale.createdAt < :to', { from, to })
                .andWhere('sale.companyId IS NULL')
                .andWhere('sale.status = :status', { status: SaleStatus.PAID })
                .groupBy('sale.paymentMethod')
                .getRawMany(),
            this.printingJobs
                .createQueryBuilder('job')
                .select('job.paymentMethod', 'method')
                .addSelect('SUM(job.price)', 'amount')
                .where('job.createdAt >= :from AND job.createdAt < :to', { from, to })
                .andWhere('job.companyId IS NULL')
                .andWhere('job.paymentStatus = :status', { status: 'PAID' })
                .groupBy('job.paymentMethod')
                .getRawMany(),
            this.refunds
                .createQueryBuilder('refund')
                .select('refund.paymentMethod', 'method')
                .addSelect('SUM(refund.amount)', 'amount')
                .where('refund.refundedAt >= :from AND refund.refundedAt < :to', { from, to })
                .andWhere('refund.companyId IS NULL')
                .groupBy('refund.paymentMethod')
                .getRawMany(),
            this.printingRefunds
                .createQueryBuilder('refund')
                .select('refund.paymentMethod', 'method')
                .addSelect('SUM(refund.amount)', 'amount')
                .where('refund.refundedAt >= :from AND refund.refundedAt < :to', { from, to })
                .andWhere('refund.companyId IS NULL')
                .groupBy('refund.paymentMethod')
                .getRawMany(),
        ]);
        const totals = new Map();
        for (const method of [...sales, ...jobs, ...refunds, ...printingRefunds].map((row) => row.method)) {
            if (!totals.has(method)) {
                totals.set(method, { sales: 0n, printing: 0n, refunds: 0n });
            }
        }
        for (const row of sales)
            totals.get(row.method).sales += toMinorUnits(row.amount);
        for (const row of jobs)
            totals.get(row.method).printing += toMinorUnits(row.amount);
        for (const row of [...refunds, ...printingRefunds]) {
            totals.get(row.method).refunds += toMinorUnits(row.amount);
        }
        const byMethod = [...totals].map(([method, total]) => ({
            method,
            sales: fromMinorUnits(total.sales),
            printing: fromMinorUnits(total.printing),
            refunds: fromMinorUnits(total.refunds),
            net: fromMinorUnits(total.sales + total.printing - total.refunds),
        }));
        const totalCollected = byMethod.reduce((sum, row) => sum + toMinorUnits(row.net), 0n);
        return {
            from: from.slice(0, 10),
            to: new Date(new Date(to).getTime() - 1).toISOString().slice(0, 10),
            totalCollected: fromMinorUnits(totalCollected),
            byMethod,
        };
    }
    async recordCashPayment(manager, input, company) {
        const session = await this.findOpenSession(manager, true, company?.companyId);
        if (!session) {
            throw new BadRequestException('Ouvrez la caisse avant d’enregistrer un paiement en espèces.');
        }
        await manager.save(CashMovement, manager.create(CashMovement, {
            ...(company
                ? {
                    companyId: company.companyId,
                    createdByMembershipId: company.membershipId,
                    ...(input.saleId ? { sourceSaleId: input.saleId } : {}),
                }
                : {}),
            ...(input.printingJobId
                ? { sourcePrintingJobId: input.printingJobId }
                : {}),
            sessionId: session.id,
            type: input.type,
            direction: 'IN',
            amount: input.amount,
            reference: input.reference,
            createdById: input.actorId,
        }));
    }
    async recordCashRefund(manager, amount, reference, actorId, reason = 'Remboursement de vente', company, saleId, printingJobId) {
        const session = await this.findOpenSession(manager, true, company?.companyId);
        if (!session) {
            throw new BadRequestException('Ouvrez la caisse avant de rembourser un paiement en espèces.');
        }
        const balance = await this.calculateBalance(session, manager);
        if (toMinorUnits(balance) < toMinorUnits(amount)) {
            throw new BadRequestException('Le solde de caisse est insuffisant pour effectuer ce remboursement en espèces.');
        }
        await manager.save(CashMovement, manager.create(CashMovement, {
            ...(company
                ? {
                    companyId: company.companyId,
                    createdByMembershipId: company.membershipId,
                    ...(saleId ? { sourceSaleId: saleId } : {}),
                }
                : {}),
            ...(printingJobId ? { sourcePrintingJobId: printingJobId } : {}),
            sessionId: session.id,
            type: 'REFUND',
            direction: 'OUT',
            amount,
            reference,
            reason,
            createdById: actorId,
        }));
    }
    findOpenSession(manager, lock, companyId) {
        return manager.findOne(CashSession, {
            where: {
                closedAt: IsNull(),
                companyId: companyId ?? IsNull(),
            },
            ...(lock ? { lock: { mode: 'pessimistic_write' } } : {}),
        });
    }
    async calculateBalance(session, manager) {
        const movements = await manager
            .getRepository(CashMovement)
            .createQueryBuilder('movement')
            .select("COALESCE(SUM(CASE WHEN movement.direction = 'IN' THEN movement.amount ELSE -movement.amount END), 0)", 'net')
            .where('movement.sessionId = :sessionId', { sessionId: session.id })
            .getRawOne();
        return fromMinorUnits(toMinorUnits(session.openingBalance) +
            toMinorUnits(movements?.net ?? '0.00'));
    }
    parsePeriod(fromInput, toInput) {
        const from = fromInput ? new Date(fromInput) : new Date();
        const to = toInput ? new Date(toInput) : from;
        if (Number.isNaN(from.getTime()) ||
            Number.isNaN(to.getTime()) ||
            from > to) {
            throw new BadRequestException('La période demandée est invalide.');
        }
        return {
            from: from.toISOString(),
            to: new Date(to.getTime() + 24 * 60 * 60 * 1000).toISOString(),
        };
    }
};
CashService = __decorate([
    Injectable(),
    __param(0, InjectRepository(CashSession)),
    __param(1, InjectRepository(CashMovement)),
    __param(2, InjectRepository(Sale)),
    __param(3, InjectRepository(PrintingJob)),
    __param(4, InjectRepository(SaleRefund)),
    __param(5, InjectRepository(PrintingRefund)),
    __metadata("design:paramtypes", [Repository,
        Repository,
        Repository,
        Repository,
        Repository,
        Repository,
        DataSource])
], CashService);
export { CashService };
//# sourceMappingURL=cash.service.js.map