import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { CashService } from '../cash/cash.service.js';
import { calculateLineTotal, sumMoney } from '../common/utils/money.js';
import { createReference } from '../common/utils/references.js';
import { Product } from '../products/entities/product.entity.js';
import { StockMovement } from '../products/entities/stock-movement.entity.js';
import { UserRole } from '../users/user-role.enum.js';
import { CollectSalePaymentDto } from './dto/collect-sale-payment.dto.js';
import { CreateSaleDto } from './dto/create-sale.dto.js';
import { RefundSaleDto } from './dto/refund-sale.dto.js';
import { PaymentMethod, SaleStatus } from './sale-status.enum.js';
import { SaleItem } from './entities/sale-item.entity.js';
import { SaleRefund } from './entities/sale-refund.entity.js';
import { Sale } from './entities/sale.entity.js';

@Injectable()
export class SalesService {
  constructor(
    @InjectRepository(Sale)
    private readonly sales: Repository<Sale>,
    private readonly dataSource: DataSource,
    private readonly cash: CashService,
  ) {}

  async findAll(actor: AuthenticatedUser): Promise<Sale[]> {
    const query = this.sales
      .createQueryBuilder('sale')
      .leftJoinAndSelect('sale.employee', 'employee')
      .leftJoinAndSelect('sale.items', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .leftJoinAndSelect('sale.refunds', 'refunds')
      .orderBy('sale.createdAt', 'DESC')
      .take(100);

    if (actor.role === UserRole.EMPLOYEE) {
      query.where('sale.employeeId = :employeeId', { employeeId: actor.id });
    }

    const sales = await query.getMany();
    return actor.role === UserRole.EMPLOYEE
      ? sales.map((sale) => this.hideUnitCosts(sale))
      : sales;
  }

  async create(input: CreateSaleDto, actor: AuthenticatedUser): Promise<Sale> {
    try {
      return await this.dataSource.transaction(async (manager) => {
        const sales = manager.getRepository(Sale);
        const existing = await sales.findOne({
          where: { idempotencyKey: input.idempotencyKey },
          relations: { employee: true, items: { product: true } },
        });
        if (existing) {
          if (existing.employeeId !== actor.id) {
            throw new ConflictException(
              'Cette clé de transaction a déjà été utilisée.',
            );
          }
          return actor.role === UserRole.EMPLOYEE
            ? this.hideUnitCosts(existing)
            : existing;
        }
        const productRepository = manager.getRepository(Product);
        const preparedItems: Array<{
          product: Product;
          quantity: number;
          subtotal: string;
          stockBefore: number;
        }> = [];

        const quantitiesByProduct = new Map<string, number>();
        for (const line of input.items) {
          quantitiesByProduct.set(
            line.productId,
            (quantitiesByProduct.get(line.productId) ?? 0) + line.quantity,
          );
        }
        const orderedLines = [...quantitiesByProduct]
          .map(([productId, quantity]) => ({ productId, quantity }))
          .sort((left, right) => left.productId.localeCompare(right.productId));
        for (const line of orderedLines) {
          const product = await productRepository.findOne({
            where: { id: line.productId, isActive: true },
            lock: { mode: 'pessimistic_write' },
          });
          if (!product) {
            throw new NotFoundException(
              `Produit ${line.productId} introuvable.`,
            );
          }
          if (product.stockQuantity < line.quantity) {
            throw new BadRequestException(
              `Stock insuffisant pour ${product.name} (${product.stockQuantity} disponible).`,
            );
          }

          const stockBefore = product.stockQuantity;
          product.stockQuantity -= line.quantity;
          await productRepository.save(product);
          preparedItems.push({
            product,
            quantity: line.quantity,
            subtotal: calculateLineTotal(product.unitPrice, line.quantity),
            stockBefore,
          });
        }

        const saleRepository = manager.getRepository(Sale);
        const sale = await saleRepository.save(
          saleRepository.create({
            idempotencyKey: input.idempotencyKey,
            reference: createReference('VNT'),
            employeeId: actor.id,
            customerName: input.customerName?.trim() || null,
            paymentMethod: input.paymentMethod,
            status:
              input.paymentMethod === PaymentMethod.CREDIT
                ? SaleStatus.PENDING
                : SaleStatus.PAID,
            total: sumMoney(preparedItems.map((item) => item.subtotal)),
          }),
        );

        const itemRepository = manager.getRepository(SaleItem);
        const stockMovements = manager.getRepository(StockMovement);
        await itemRepository.save(
          preparedItems.map(({ product, quantity, subtotal }) =>
            itemRepository.create({
              saleId: sale.id,
              productId: product.id,
              productName: product.name,
              quantity,
              unitPrice: product.unitPrice,
              unitCost: product.averageCost,
              subtotal,
            }),
          ),
        );
        await stockMovements.save(
          preparedItems.map(({ product, quantity, stockBefore }) =>
            stockMovements.create({
              productId: product.id,
              type: 'SALE',
              quantityChange: -quantity,
              stockBefore,
              stockAfter: product.stockQuantity,
              unitCost: product.averageCost,
              reference: sale.reference,
              createdById: actor.id,
            }),
          ),
        );
        if (input.paymentMethod === PaymentMethod.CASH) {
          await this.cash.recordCashPayment(manager, {
            type: 'SALE',
            amount: sale.total,
            reference: sale.reference,
            actorId: actor.id,
          });
        }

        const createdSale = await saleRepository.findOneOrFail({
          where: { id: sale.id },
          relations: { employee: true, items: { product: true } },
        });
        return actor.role === UserRole.EMPLOYEE
          ? this.hideUnitCosts(createdSale)
          : createdSale;
      });
    } catch (error) {
      const driverError =
        error instanceof QueryFailedError
          ? (error.driverError as { code?: string; constraint?: string })
          : undefined;
      if (
        driverError?.code === '23505' &&
        driverError.constraint === 'sales_idempotency_key_unique'
      ) {
        const existing = await this.sales.findOne({
          where: { idempotencyKey: input.idempotencyKey },
          relations: { employee: true, items: { product: true } },
        });
        if (!existing) throw error;
        if (existing.employeeId !== actor.id) {
          throw new ConflictException(
            'Cette clé de transaction a déjà été utilisée.',
          );
        }
        return actor.role === UserRole.EMPLOYEE
          ? this.hideUnitCosts(existing)
          : existing;
      }
      throw error;
    }
  }

  async findOne(id: string, actor: AuthenticatedUser): Promise<Sale> {
    const sale = await this.sales.findOne({
      where: { id },
      relations: {
        employee: true,
        items: { product: true },
        refunds: { refundedBy: true },
      },
    });
    if (!sale) throw new NotFoundException('Vente introuvable.');
    if (actor.role === UserRole.EMPLOYEE && sale.employeeId !== actor.id) {
      throw new ForbiddenException(
        'Vous ne pouvez consulter que vos propres ventes.',
      );
    }
    return actor.role === UserRole.EMPLOYEE ? this.hideUnitCosts(sale) : sale;
  }

  async collectPayment(
    id: string,
    input: CollectSalePaymentDto,
    actor: AuthenticatedUser,
  ): Promise<Sale> {
    return this.dataSource.transaction(async (manager) => {
      const sales = manager.getRepository(Sale);
      const sale = await sales.findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!sale) throw new NotFoundException('Vente introuvable.');
      if (actor.role === UserRole.EMPLOYEE && sale.employeeId !== actor.id) {
        throw new ForbiddenException(
          'Vous ne pouvez encaisser que vos propres ventes.',
        );
      }
      if (sale.status !== SaleStatus.PENDING) {
        throw new BadRequestException(
          'Cette vente n’est pas en attente de paiement.',
        );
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
        });
      }
      const updatedSale = await sales.findOneOrFail({
        where: { id },
        relations: { employee: true, items: { product: true } },
      });
      return actor.role === UserRole.EMPLOYEE
        ? this.hideUnitCosts(updatedSale)
        : updatedSale;
    });
  }

  async refund(
    id: string,
    input: RefundSaleDto,
    actor: AuthenticatedUser,
  ): Promise<Sale> {
    return this.dataSource.transaction(async (manager) => {
      const sales = manager.getRepository(Sale);
      const sale = await sales.findOne({
        where: { id },
        relations: { items: true },
        lock: { mode: 'pessimistic_write' },
      });
      if (!sale) throw new NotFoundException('Vente introuvable.');
      if (sale.status !== SaleStatus.PAID) {
        throw new BadRequestException(
          'Seule une vente payée peut être remboursée.',
        );
      }
      sale.status = SaleStatus.REFUNDED;
      await sales.save(sale);
      await manager.save(
        SaleRefund,
        manager.create(SaleRefund, {
          saleId: sale.id,
          amount: sale.total,
          paymentMethod: sale.paymentMethod,
          reason: input.reason,
          refundedById: actor.id,
        }),
      );

      const products = manager.getRepository(Product);
      const movements = manager.getRepository(StockMovement);
      for (const item of [...sale.items].sort((left, right) =>
        left.productId.localeCompare(right.productId),
      )) {
        const product = await products.findOne({
          where: { id: item.productId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!product) {
          throw new NotFoundException(
            `Produit ${item.productName} introuvable.`,
          );
        }
        const stockBefore = product.stockQuantity;
        product.stockQuantity += item.quantity;
        await products.save(product);
        await movements.save(
          movements.create({
            productId: product.id,
            type: 'REFUND',
            quantityChange: item.quantity,
            stockBefore,
            stockAfter: product.stockQuantity,
            unitCost: product.averageCost,
            reference: sale.reference,
            reason: input.reason,
            createdById: actor.id,
          }),
        );
      }
      if (sale.paymentMethod === PaymentMethod.CASH) {
        await this.cash.recordCashRefund(
          manager,
          sale.total,
          sale.reference,
          actor.id,
        );
      }
      return sales.findOneOrFail({
        where: { id },
        relations: { employee: true, items: { product: true }, refunds: true },
      });
    });
  }

  private hideUnitCosts(sale: Sale): Sale {
    for (const item of sale.items) {
      item.unitCost = null;
      if (item.product) item.product.averageCost = null;
    }
    return sale;
  }
}
