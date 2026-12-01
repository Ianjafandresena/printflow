import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { IsNull, Not, QueryFailedError, type EntityManager } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { Product } from '../products/entities/product.entity.js';
import { StockMovement } from '../products/entities/stock-movement.entity.js';
import { calculateWeightedAverageCost, fromMinorUnits, roundQuantity, toMinorUnits } from '../common/utils/money.js';
import { createReference } from '../common/utils/references.js';
import { StockBalance } from './entities/stock-balance.entity.js';
import { StockLocation } from './entities/stock-location.entity.js';
import {
  StockOperation,
  type StockOperationType,
} from './entities/stock-operation.entity.js';
import { StockValueSnapshot } from './entities/stock-value-snapshot.entity.js';

export interface StockEngineLine {
  productId: string;
  quantityChange: number;
  unitCost?: string | null;
}

export interface StockEngineInput {
  type: StockOperationType;
  lines: StockEngineLine[];
  locationId?: string;
  sourceLocationId?: string;
  destinationLocationId?: string;
  destination?: string | null;
  sourceType?: string | null;
  sourceId?: string | null;
  sourceReference?: string | null;
  reason?: string | null;
  comment?: string | null;
  idempotencyKey?: string | null;
  sourceOperationId?: string | null;
  existingOperationId?: string;
}

function companyWhere(company?: CompanyRequestContext) {
  return { companyId: company?.companyId ?? IsNull() };
}

function calculateAverageAfterRemoval(
  quantityBefore: number,
  averageCost: string | null,
  quantityRemoved: number,
  unitCost: string,
): string | null {
  const beforeMilli = BigInt(Math.round(quantityBefore * 1000));
  const removedMilli = BigInt(Math.round(quantityRemoved * 1000));
  const remainingMilli = beforeMilli - removedMilli;
  if (remainingMilli < 0n) {
    throw new BadRequestException('La quantité à retirer dépasse le stock disponible.');
  }
  if (remainingMilli === 0n) return null;
  const value =
    toMinorUnits(averageCost ?? '0.00') * beforeMilli -
    toMinorUnits(unitCost) * removedMilli;
  if (value < 0n) {
    throw new ConflictException(
      'Le coût de retrait dépasse la valeur moyenne du stock disponible.',
    );
  }
  return fromMinorUnits((value + remainingMilli / 2n) / remainingMilli);
}

async function findLocation(
  manager: EntityManager,
  locationId: string,
  company?: CompanyRequestContext,
  lock = false,
): Promise<StockLocation> {
  const location = await manager.getRepository(StockLocation).findOne({
    where: { id: locationId, ...companyWhere(company), isActive: true },
    ...(lock ? { lock: { mode: 'pessimistic_write' as const } } : {}),
  });
  if (!location) throw new NotFoundException('Dépôt introuvable ou inactif.');
  return location;
}

async function getOrCreateBalance(
  manager: EntityManager,
  locationId: string,
  productId: string,
  company?: CompanyRequestContext,
): Promise<StockBalance> {
  const balances = manager.getRepository(StockBalance);
  let balance = await balances.findOne({
    where: {
      ...companyWhere(company),
      locationId,
      productId,
    },
    lock: { mode: 'pessimistic_write' },
  });
  if (!balance) {
    balance = balances.create({
      companyId: company?.companyId ?? null,
      locationId,
      productId,
      quantity: 0,
    });
  }
  return balance;
}

function aggregateLines(lines: StockEngineLine[]): StockEngineLine[] {
  const byProduct = new Map<string, StockEngineLine>();
  for (const line of lines) {
    const quantityChange = roundQuantity(line.quantityChange);
    if (!Number.isFinite(quantityChange) || quantityChange === 0) {
      throw new BadRequestException('Chaque mouvement doit avoir une quantité non nulle.');
    }
    const existing = byProduct.get(line.productId);
    if (existing && existing.unitCost !== line.unitCost) {
      throw new BadRequestException(
        'Un produit ne peut pas avoir plusieurs coûts unitaires dans la même opération.',
      );
    }
    byProduct.set(line.productId, {
      productId: line.productId,
      quantityChange: roundQuantity((existing?.quantityChange ?? 0) + quantityChange),
      unitCost: line.unitCost,
    });
  }
  return [...byProduct.values()]
    .filter((line) => line.quantityChange !== 0)
    .sort((left, right) => left.productId.localeCompare(right.productId));
}

export async function applyStockOperation(
  manager: EntityManager,
  actor: AuthenticatedUser,
  company: CompanyRequestContext | undefined,
  input: StockEngineInput,
): Promise<StockOperation> {
  const lines = aggregateLines(input.lines);
  if (!lines.length) throw new BadRequestException('L’opération ne contient aucun mouvement.');
  const operations = manager.getRepository(StockOperation);
  const scope = companyWhere(company);
  const postingDraft = input.existingOperationId
    ? await operations.findOne({
        where: { id: input.existingOperationId, ...scope },
        lock: { mode: 'pessimistic_write' },
      })
    : null;
  if (input.existingOperationId && !postingDraft) {
    throw new NotFoundException('Brouillon de sortie introuvable.');
  }
  if (postingDraft && (postingDraft.status !== 'DRAFT' || postingDraft.type !== input.type)) {
    throw new ConflictException('Cette opération n’est plus un brouillon validable.');
  }
  if (input.idempotencyKey) {
    const existing = await operations.findOne({
      where: { ...scope, idempotencyKey: input.idempotencyKey },
    });
    if (existing && existing.id !== postingDraft?.id) {
      if (existing.createdById !== actor.id || existing.type !== input.type) {
        throw new ConflictException('Cette clé d’opération a déjà été utilisée.');
      }
      return existing;
    }
  }
  if (input.sourceType && input.sourceId) {
    const existing = await operations.findOne({
      where: {
        ...scope,
        sourceType: input.sourceType,
        sourceId: input.sourceId,
        ...(postingDraft ? { id: Not(postingDraft.id) } : {}),
      },
    });
    if (existing) {
      throw new ConflictException('Cette opération source possède déjà un mouvement de stock.');
    }
  }

  const isTransfer = input.type === 'TRANSFER';
  const locationIds = isTransfer
    ? [input.sourceLocationId, input.destinationLocationId]
    : [input.locationId];
  if (locationIds.some((id) => !id)) {
    throw new BadRequestException('Le dépôt de l’opération est obligatoire.');
  }
  if (
    isTransfer &&
    input.sourceLocationId === input.destinationLocationId
  ) {
    throw new BadRequestException('Les dépôts source et destinataire doivent être différents.');
  }
  const uniqueLocations = [...new Set(locationIds as string[])].sort();
  for (const locationId of uniqueLocations) {
    await findLocation(manager, locationId, company, true);
  }

  let operation: StockOperation;
  if (postingDraft) {
    postingDraft.status = 'POSTED';
    operation = await operations.save(postingDraft);
  } else {
    operation = await operations.save(
      operations.create({
        companyId: company?.companyId ?? null,
        reference: createReference('STK'),
        type: input.type,
        status: 'POSTED',
        idempotencyKey: input.idempotencyKey ?? null,
        sourceType: input.sourceType ?? null,
        sourceId: input.sourceId ?? null,
        sourceReference: input.sourceReference ?? null,
        sourceLocationId: input.sourceLocationId ?? null,
        destinationLocationId: input.destinationLocationId ?? null,
        destination: input.destination ?? null,
        reason: input.reason ?? null,
        comment: input.comment ?? null,
        createdById: actor.id,
        createdByMembershipId: company?.membershipId ?? null,
        reversedFromId: input.sourceOperationId ?? null,
      }),
    );
  }
  const products = manager.getRepository(Product);
  const balances = manager.getRepository(StockBalance);
  const movements = manager.getRepository(StockMovement);
  const affectedLocationIds = new Set<string>();

  for (const line of lines) {
    const product = await products.findOne({
      where: { id: line.productId, ...scope },
      lock: { mode: 'pessimistic_write' },
    });
    if (!product) throw new NotFoundException('Produit introuvable dans cette entreprise.');
    if (!product.isStockTracked) {
      throw new BadRequestException(`${product.name} n’est pas suivi en stock.`);
    }

    if (input.type === 'TRANSFER') {
      if (line.quantityChange < 0) {
        throw new BadRequestException('La quantité à transférer doit être positive.');
      }
      const sourceBalance = await getOrCreateBalance(
        manager,
        input.sourceLocationId!,
        product.id,
        company,
      );
      const destinationBalance = await getOrCreateBalance(
        manager,
        input.destinationLocationId!,
        product.id,
        company,
      );
      if (sourceBalance.quantity < line.quantityChange) {
        throw new BadRequestException(
          `Stock insuffisant pour ${product.name} dans le dépôt source.`,
        );
      }
      const sourceBefore = sourceBalance.quantity;
      const destinationBefore = destinationBalance.quantity;
      sourceBalance.quantity = roundQuantity(sourceBefore - line.quantityChange);
      destinationBalance.quantity = roundQuantity(
        destinationBefore + line.quantityChange,
      );
      await balances.save([sourceBalance, destinationBalance]);
      affectedLocationIds.add(input.sourceLocationId!);
      affectedLocationIds.add(input.destinationLocationId!);
      await movements.save([
        movements.create({
          companyId: company?.companyId ?? null,
          createdByMembershipId: company?.membershipId ?? null,
          operationId: operation.id,
          locationId: input.sourceLocationId!,
          productId: product.id,
          type: 'TRANSFER_OUT',
          quantityChange: -line.quantityChange,
          stockBefore: sourceBefore,
          stockAfter: sourceBalance.quantity,
          unitCost: product.averageCost,
          reference: operation.reference,
          reason: input.reason ?? 'Transfert entre dépôts',
          createdById: actor.id,
        }),
        movements.create({
          companyId: company?.companyId ?? null,
          createdByMembershipId: company?.membershipId ?? null,
          operationId: operation.id,
          locationId: input.destinationLocationId!,
          productId: product.id,
          type: 'TRANSFER_IN',
          quantityChange: line.quantityChange,
          stockBefore: destinationBefore,
          stockAfter: destinationBalance.quantity,
          unitCost: product.averageCost,
          reference: operation.reference,
          reason: input.reason ?? 'Transfert entre dépôts',
          createdById: actor.id,
        }),
      ]);
      continue;
    }

    const balance = await getOrCreateBalance(
      manager,
      input.locationId!,
      product.id,
      company,
    );
    const locationBefore = balance.quantity;
    const locationAfter = roundQuantity(locationBefore + line.quantityChange);
    if (locationAfter < 0) {
      throw new BadRequestException(
        `Stock insuffisant pour ${product.name} dans le dépôt sélectionné.`,
      );
    }
    const stockBefore = product.stockQuantity;
    const stockAfter = roundQuantity(stockBefore + line.quantityChange);
    if (stockAfter < 0) {
      throw new BadRequestException(`Le stock global de ${product.name} ne peut pas être négatif.`);
    }

    const averageCostBefore = product.averageCost;
    const incomingCost =
      line.unitCost === undefined ? product.averageCost : line.unitCost;
    if (line.quantityChange > 0) {
      if (product.averageCost === null && stockBefore > 0 && incomingCost === null) {
        throw new BadRequestException(
          `Renseignez le coût unitaire de ${product.name} avant cette entrée de stock.`,
        );
      }
      if (incomingCost !== null && incomingCost !== undefined) {
        product.averageCost = calculateWeightedAverageCost(
          stockBefore,
          product.averageCost ?? '0.00',
          line.quantityChange,
          incomingCost,
        );
      }
    } else if (
      input.type === 'SUPPLIER_RETURN' ||
      (input.type === 'RECEIPT' && line.quantityChange < 0)
    ) {
      product.averageCost = calculateAverageAfterRemoval(
        stockBefore,
        product.averageCost,
        Math.abs(line.quantityChange),
        incomingCost ?? product.averageCost ?? '0.00',
      );
    }

    product.stockQuantity = stockAfter;
    balance.quantity = locationAfter;
    await products.save(product);
    await balances.save(balance);
    affectedLocationIds.add(input.locationId!);
    await movements.save(
      movements.create({
        companyId: company?.companyId ?? null,
        createdByMembershipId: company?.membershipId ?? null,
        operationId: operation.id,
        locationId: input.locationId!,
        productId: product.id,
        type: input.type,
        quantityChange: line.quantityChange,
        stockBefore: locationBefore,
        stockAfter: locationAfter,
        unitCost:
          line.quantityChange < 0
            ? averageCostBefore
            : incomingCost ?? product.averageCost,
        reference: input.sourceReference ?? operation.reference,
        reason: input.reason ?? null,
        createdById: actor.id,
      }),
    );
  }
  await captureStockValueSnapshots(
    manager,
    operation,
    [...affectedLocationIds],
    company,
  );
  return operation;
}

async function captureStockValueSnapshots(
  manager: EntityManager,
  operation: StockOperation,
  locationIds: string[],
  company?: CompanyRequestContext,
): Promise<void> {
  const snapshots = manager.getRepository(StockValueSnapshot);
  const companyId = company?.companyId ?? null;
  for (const locationId of locationIds) {
    const [row] = await manager.query(
      `SELECT
         CASE WHEN count(*) FILTER (
           WHERE b."quantity" > 0 AND p."average_cost" IS NULL
         ) > 0 THEN NULL ELSE COALESCE(sum(b."quantity" * p."average_cost"), 0) END AS value,
         count(*) FILTER (WHERE b."quantity" > 0 AND p."average_cost" IS NULL)::integer AS unknown_cost_count
       FROM "stock_balances" b
       JOIN "products" p ON p."id" = b."product_id"
       WHERE b."company_id" IS NOT DISTINCT FROM $1
         AND b."location_id" = $2`,
      [companyId, locationId],
    );
    await snapshots.save(
      snapshots.create({
        companyId,
        operationId: operation.id,
        locationId,
        stockValue: row.value === null ? null : String(row.value),
        unknownCostCount: Number(row.unknown_cost_count),
      }),
    );
  }
  const [total] = await manager.query(
    `SELECT
       CASE WHEN count(*) FILTER (
         WHERE b."quantity" > 0 AND p."average_cost" IS NULL
       ) > 0 THEN NULL ELSE COALESCE(sum(b."quantity" * p."average_cost"), 0) END AS value,
       count(*) FILTER (WHERE b."quantity" > 0 AND p."average_cost" IS NULL)::integer AS unknown_cost_count
     FROM "stock_balances" b
     JOIN "products" p ON p."id" = b."product_id"
     WHERE b."company_id" IS NOT DISTINCT FROM $1`,
    [companyId],
  );
  await snapshots.save(
    snapshots.create({
      companyId,
      operationId: operation.id,
      locationId: null,
      stockValue: total.value === null ? null : String(total.value),
      unknownCostCount: Number(total.unknown_cost_count),
    }),
  );
}

export async function defaultStockLocationId(
  manager: EntityManager,
  company?: CompanyRequestContext,
): Promise<string> {
  const location = await ensureDefaultStockLocation(manager, company);
  return location.id;
}

export async function ensureDefaultStockLocation(
  manager: EntityManager,
  company?: CompanyRequestContext,
): Promise<StockLocation> {
  const locations = manager.getRepository(StockLocation);
  const scope = companyWhere(company);
  let location = await locations.findOne({
    where: { ...scope, isDefault: true, isActive: true },
  });
  if (location) return location;
  try {
    location = await locations.save(
      locations.create({
        companyId: company?.companyId ?? null,
        name: 'Dépôt principal',
        isDefault: true,
        isActive: true,
      }),
    );
    return location;
  } catch (error) {
    if (
      !(error instanceof QueryFailedError) ||
      (error.driverError as { code?: string }).code !== '23505'
    ) {
      throw error;
    }
    location = await locations.findOne({
      where: { ...scope, isDefault: true, isActive: true },
    });
    if (!location) throw error;
  }
  return location;
}
