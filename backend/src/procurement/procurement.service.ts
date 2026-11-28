import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import {
  calculateLineTotal,
  calculateWeightedAverageCost,
  sumMoney,
} from '../common/utils/money.js';
import { createReference } from '../common/utils/references.js';
import { Product } from '../products/entities/product.entity.js';
import { StockMovement } from '../products/entities/stock-movement.entity.js';
import { SupplierCatalogItem } from '../suppliers/entities/supplier-catalog-item.entity.js';
import { UserRole } from '../users/user-role.enum.js';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto.js';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto.js';
import { PurchaseOrderItem } from './entities/purchase-order-item.entity.js';
import { PurchaseOrder } from './entities/purchase-order.entity.js';
import { PurchaseOrderStatus } from './purchase-order-status.enum.js';

@Injectable()
export class ProcurementService {
  constructor(
    @InjectRepository(PurchaseOrder)
    private readonly orders: Repository<PurchaseOrder>,
    private readonly dataSource: DataSource,
  ) {}

  findAll(): Promise<PurchaseOrder[]> {
    return this.orders.find({
      relations: {
        supplier: true,
        createdBy: true,
        items: { product: true, catalogItem: true },
      },
      order: { createdAt: 'DESC' },
      take: 100,
    });
  }

  create(
    input: CreatePurchaseOrderDto,
    actor: AuthenticatedUser,
  ): Promise<PurchaseOrder> {
    return this.dataSource.transaction(async (manager) => {
      const catalogRepository = manager.getRepository(SupplierCatalogItem);
      const orderRepository = manager.getRepository(PurchaseOrder);
      const orderItemRepository = manager.getRepository(PurchaseOrderItem);
      const consolidated = new Map<string, number>();
      for (const line of input.items) {
        consolidated.set(
          line.catalogItemId,
          (consolidated.get(line.catalogItemId) ?? 0) + line.quantity,
        );
      }

      const preparedItems: Array<{
        catalog: SupplierCatalogItem;
        quantity: number;
        subtotal: string;
      }> = [];
      for (const [catalogItemId, quantity] of [...consolidated].sort(([left], [right]) => left.localeCompare(right))) {
        const catalog = await catalogRepository.findOne({
          where: { id: catalogItemId, supplierId: input.supplierId },
          relations: { product: true, supplier: true },
          lock: { mode: 'pessimistic_write' },
        });
        if (!catalog || !catalog.supplier.isActive || !catalog.product.isActive) {
          throw new NotFoundException(
            'Un article sélectionné n’est plus disponible au catalogue.',
          );
        }
        if (
          catalog.availableQuantity !== null &&
          catalog.availableQuantity < quantity
        ) {
          throw new BadRequestException(
            `Disponibilité insuffisante pour ${catalog.product.name}.`,
          );
        }
        if (catalog.availableQuantity !== null) {
          catalog.availableQuantity -= quantity;
          await catalogRepository.save(catalog);
        }
        preparedItems.push({
          catalog,
          quantity,
          subtotal: calculateLineTotal(catalog.unitPrice, quantity),
        });
      }

      const order = await orderRepository.save(
        orderRepository.create({
          reference: createReference('APP'),
          supplierId: input.supplierId,
          createdById: actor.id,
          status: PurchaseOrderStatus.SUBMITTED,
          total: sumMoney(preparedItems.map((item) => item.subtotal)),
        }),
      );
      await orderItemRepository.save(
        preparedItems.map(({ catalog, quantity, subtotal }) =>
          orderItemRepository.create({
            purchaseOrderId: order.id,
            catalogItemId: catalog.id,
            productId: catalog.productId,
            productName: catalog.product.name,
            quantity,
            unitPrice: catalog.unitPrice,
            subtotal,
          }),
        ),
      );

      return orderRepository.findOneOrFail({
        where: { id: order.id },
        relations: {
          supplier: true,
          createdBy: true,
          items: { product: true, catalogItem: true },
        },
      });
    });
  }

  updateStatus(
    id: string,
    input: UpdatePurchaseOrderDto,
    actor: AuthenticatedUser,
  ): Promise<PurchaseOrder> {
    return this.dataSource.transaction(async (manager) => {
      const orders = manager.getRepository(PurchaseOrder);
      const order = await orders.findOne({
        where: { id },
        relations: { items: { catalogItem: true } },
        lock: { mode: 'pessimistic_write' },
      });
      if (!order) throw new NotFoundException('Commande introuvable.');
      if (
        actor.role === UserRole.MANAGER &&
        order.createdById !== actor.id
      ) {
        throw new BadRequestException(
          'Un responsable ne peut modifier que ses propres commandes.',
        );
      }

      const nextStatuses: Record<
        PurchaseOrderStatus,
        PurchaseOrderStatus[]
      > = {
        [PurchaseOrderStatus.SUBMITTED]: [
          PurchaseOrderStatus.CONFIRMED,
          PurchaseOrderStatus.CANCELLED,
        ],
        [PurchaseOrderStatus.CONFIRMED]: [
          PurchaseOrderStatus.RECEIVED,
          PurchaseOrderStatus.CANCELLED,
        ],
        [PurchaseOrderStatus.RECEIVED]: [],
        [PurchaseOrderStatus.CANCELLED]: [],
      };
      if (!nextStatuses[order.status].includes(input.status)) {
        throw new BadRequestException(
          `Transition de statut invalide : ${order.status} vers ${input.status}.`,
        );
      }

      if (input.status === PurchaseOrderStatus.CANCELLED) {
        const catalogRepository = manager.getRepository(SupplierCatalogItem);
        for (const item of [...order.items].sort((left, right) => left.productId.localeCompare(right.productId))) {
          const catalog = await catalogRepository.findOne({
            where: { id: item.catalogItemId },
            lock: { mode: 'pessimistic_write' },
          });
          if (catalog && catalog.availableQuantity !== null) {
            catalog.availableQuantity += item.quantity;
            await catalogRepository.save(catalog);
          }
        }
      }

      if (input.status === PurchaseOrderStatus.RECEIVED) {
        const products = manager.getRepository(Product);
        const stockMovements = manager.getRepository(StockMovement);
        for (const item of order.items) {
          const product = await products.findOne({
            where: { id: item.productId },
            lock: { mode: 'pessimistic_write' },
          });
          if (!product) {
            throw new NotFoundException(
              `Produit ${item.productName} introuvable à la réception.`,
            );
          }
          if (product.stockQuantity > 0 && product.averageCost === null) {
            throw new BadRequestException(
              `Renseignez le coût d’achat moyen de ${product.name} avant de réceptionner cette commande.`,
            );
          }
          const stockBefore = product.stockQuantity;
          product.averageCost = calculateWeightedAverageCost(
            stockBefore,
            product.averageCost ?? '0.00',
            item.quantity,
            item.unitPrice,
          );
          product.stockQuantity += item.quantity;
          await products.save(product);
          await stockMovements.save(
            stockMovements.create({
              productId: product.id,
              type: 'RECEIPT',
              quantityChange: item.quantity,
              stockBefore,
              stockAfter: product.stockQuantity,
              unitCost: item.unitPrice,
              reference: order.reference,
              createdById: actor.id,
            }),
          );
        }
      }

      order.status = input.status;
      await orders.save(order);
      return orders.findOneOrFail({
        where: { id: order.id },
        relations: { supplier: true, createdBy: true, items: { product: true } },
      });
    });
  }
}
