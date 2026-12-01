import { randomUUID } from 'node:crypto';
import { DataSource, In } from 'typeorm';
import { Company } from '../companies/entities/company.entity.js';
import { CompanyMembership } from '../companies/entities/company-membership.entity.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { MembershipRole, MembershipStatus } from '../companies/company.enums.js';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/user-role.enum.js';
import { Product } from '../products/entities/product.entity.js';
import { StockMovement } from '../products/entities/stock-movement.entity.js';
import { Supplier } from '../suppliers/entities/supplier.entity.js';
import { SupplierCatalogItem } from '../suppliers/entities/supplier-catalog-item.entity.js';
import { SupplierAvailabilityStatus } from '../suppliers/supplier-availability-status.enum.js';
import { PurchaseOrder } from '../procurement/entities/purchase-order.entity.js';
import { PurchaseOrderItem } from '../procurement/entities/purchase-order-item.entity.js';
import { PurchaseReceipt } from '../procurement/entities/purchase-receipt.entity.js';
import { PurchaseReceiptItem } from '../procurement/entities/purchase-receipt-item.entity.js';
import { SupplierInvoice } from '../procurement/entities/supplier-invoice.entity.js';
import { SupplierPayment } from '../procurement/entities/supplier-payment.entity.js';
import { PurchaseOrderStatus } from '../procurement/purchase-order-status.enum.js';
import { PurchaseReceiptStatus } from '../procurement/purchase-receipt-status.enum.js';
import { Role } from '../rbac/entities/role.entity.js';
import { Permission } from '../rbac/entities/permission.entity.js';
import { RolePermission } from '../rbac/entities/role-permission.entity.js';
import { ROLE_SEEDS } from '../rbac/role-permission.matrix.js';
import { RoleScope } from '../rbac/role-scope.enum.js';
import { StockBalance } from './entities/stock-balance.entity.js';
import { StockCount } from './entities/stock-count.entity.js';
import { StockCountItem } from './entities/stock-count-item.entity.js';
import { StockLocation } from './entities/stock-location.entity.js';
import { StockOperation } from './entities/stock-operation.entity.js';
import { StockOperationLine } from './entities/stock-operation-line.entity.js';
import { StockValueSnapshot } from './entities/stock-value-snapshot.entity.js';
import { StockService } from './stock.service.js';

const databaseUrl = process.env.SAAS_TEST_DATABASE_URL;
const describeWithSaasDatabase = databaseUrl ? describe : describe.skip;
const ownerPermissions =
  ROLE_SEEDS.find((seed) => seed.code === MembershipRole.OWNER)?.permissions ?? [];

describeWithSaasDatabase('Stock management isolation (local PostgreSQL)', () => {
  let dataSource: DataSource;
  let stock: StockService;
  const userIds: string[] = [];
  const companyIds: string[] = [];
  const productIds: string[] = [];

  beforeAll(async () => {
    if (!databaseUrl) throw new Error('SAAS_TEST_DATABASE_URL is required.');
    const target = new URL(databaseUrl);
    if (
      !['localhost', '127.0.0.1', '::1'].includes(target.hostname.toLowerCase()) ||
      target.pathname !== '/printflow_saas_dev'
    ) {
      throw new Error('Stock integration tests require the dedicated local database.');
    }

    dataSource = new DataSource({
      type: 'postgres',
      url: databaseUrl,
      entities: [
        User,
        Company,
        CompanyMembership,
        Product,
        StockMovement,
        Supplier,
        SupplierCatalogItem,
        PurchaseOrder,
        PurchaseOrderItem,
        PurchaseReceipt,
        PurchaseReceiptItem,
        SupplierInvoice,
        SupplierPayment,
        StockBalance,
        StockCount,
        StockCountItem,
        StockLocation,
        StockOperation,
        StockOperationLine,
        StockValueSnapshot,
        Role,
        Permission,
        RolePermission,
      ],
      synchronize: false,
    });
    await dataSource.initialize();
    const [{ database }] = await dataSource.query(
      'SELECT current_database() AS database',
    );
    if (database !== 'printflow_saas_dev') {
      await dataSource.destroy();
      throw new Error(`Refusing database ${database}.`);
    }
    stock = new StockService(dataSource);
  });

  afterAll(async () => {
    if (!dataSource?.isInitialized) return;
    if (companyIds.length) {
      const companyId = In([...new Set(companyIds)]);
      await dataSource.getRepository(StockMovement).delete({ companyId });
      await dataSource.getRepository(StockValueSnapshot).delete({ companyId });
      await dataSource.getRepository(StockCountItem).delete({ companyId });
      await dataSource.getRepository(StockCount).delete({ companyId });
      await dataSource.getRepository(StockOperationLine).delete({ companyId });
      await dataSource.getRepository(StockBalance).delete({ companyId });
      await dataSource.getRepository(StockOperation).delete({ companyId });
      await dataSource.getRepository(StockLocation).delete({ companyId });
      await dataSource.getRepository(PurchaseReceiptItem).delete({ companyId });
      await dataSource.getRepository(PurchaseReceipt).delete({ companyId });
      await dataSource.getRepository(PurchaseOrderItem).delete({ companyId });
      await dataSource.getRepository(PurchaseOrder).delete({ companyId });
      await dataSource.getRepository(SupplierCatalogItem).delete({ companyId });
      await dataSource.getRepository(Supplier).delete({ companyId });
    }
    if (productIds.length) {
      await dataSource.getRepository(Product).delete({ id: In([...new Set(productIds)]) });
    }
    if (companyIds.length) {
      await dataSource
        .getRepository(Company)
        .delete({ id: In([...new Set(companyIds)]) });
    }
    if (userIds.length) {
      await dataSource.getRepository(User).delete({ id: In([...new Set(userIds)]) });
    }
    await dataSource.destroy();
  });

  it('records entries, transfers, exits, and physical counts without leaking tenants', async () => {
    const userRepository = dataSource.getRepository(User);
    const user = await userRepository.save(
      userRepository.create({
        email: `stock-${randomUUID()}@example.test`,
        passwordHash: 'not-used-by-this-test',
        firstName: 'Stock',
        lastName: 'Owner',
        role: UserRole.ADMIN,
        isActive: true,
        isApproved: true,
      }),
    );
    userIds.push(user.id);

    const companyRepository = dataSource.getRepository(Company);
    const company = await companyRepository.save(
      companyRepository.create({ name: `Stock A ${randomUUID()}` }),
    );
    const otherCompany = await companyRepository.save(
      companyRepository.create({ name: `Stock B ${randomUUID()}` }),
    );
    companyIds.push(company.id, otherCompany.id);

    const ownerRole = await dataSource.getRepository(Role).findOneByOrFail({
      code: MembershipRole.OWNER,
      scope: RoleScope.COMPANY,
    });
    const membershipRepository = dataSource.getRepository(CompanyMembership);
    const memberships = await membershipRepository.save([
      membershipRepository.create({
        companyId: company.id,
        userId: user.id,
        role: MembershipRole.OWNER,
        roleId: ownerRole.id,
        roleScope: RoleScope.COMPANY,
        status: MembershipStatus.ACTIVE,
      }),
      membershipRepository.create({
        companyId: otherCompany.id,
        userId: user.id,
        role: MembershipRole.OWNER,
        roleId: ownerRole.id,
        roleScope: RoleScope.COMPANY,
        status: MembershipStatus.ACTIVE,
      }),
    ]);
    const context: CompanyRequestContext = {
      companyId: company.id,
      companyName: company.name,
      membershipId: memberships[0].id,
      sessionId: randomUUID(),
      userId: user.id,
      role: MembershipRole.OWNER,
      roleId: ownerRole.id,
      permissions: ownerPermissions,
    };
    const otherContext: CompanyRequestContext = {
      ...context,
      companyId: otherCompany.id,
      companyName: otherCompany.name,
      membershipId: memberships[1].id,
    };

    const productRepository = dataSource.getRepository(Product);
    const product = await productRepository.save(
      productRepository.create({
        companyId: company.id,
        sku: `STOCK-${randomUUID()}`,
        name: 'Stock test paper',
        unitCode: 'PCE',
        packageName: null,
        packageQuantity: null,
        packagePrice: null,
        description: null,
        imageDataUrl: null,
        unitPrice: '5.00',
        averageCost: null,
        stockQuantity: 0,
        minimumStock: 6,
        maximumStock: null,
        isStockTracked: true,
        isActive: true,
      }),
    );
    productIds.push(product.id);

    const locations = await stock.findLocations(
      {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: UserRole.ADMIN,
      },
      context,
    );
    const sourceLocation = locations.find((location) => location.isDefault)!;
    const destinationLocation = await stock.createLocation(
      { name: `Atelier ${randomUUID()}` },
      {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: UserRole.ADMIN,
      },
      context,
    );
    const actor = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: UserRole.ADMIN,
    };

    const entry = await stock.createEntry(
      {
        locationId: sourceLocation.id,
        type: 'MANUAL_ENTRY',
        reason: 'Stock initial de test',
        idempotencyKey: randomUUID(),
        items: [{ productId: product.id, quantity: 10, unitCost: 2 }],
      },
      actor,
      context,
    );
    const repeatedEntry = await stock.createEntry(
      {
        locationId: sourceLocation.id,
        type: 'MANUAL_ENTRY',
        reason: 'Stock initial de test',
        idempotencyKey: entry.idempotencyKey!,
        items: [{ productId: product.id, quantity: 10, unitCost: 2 }],
      },
      actor,
      context,
    );
    expect(repeatedEntry.id).toBe(entry.id);

    const transfer = await stock.createTransfer(
      {
        sourceLocationId: sourceLocation.id,
        destinationLocationId: destinationLocation.id,
        idempotencyKey: randomUUID(),
        items: [{ productId: product.id, quantity: 3 }],
      },
      actor,
      context,
    );
    const exitDraft = await stock.createExit(
      {
        locationId: destinationLocation.id,
        type: 'INTERNAL_CONSUMPTION',
        reason: 'Utilisation administrative',
        idempotencyKey: randomUUID(),
        items: [{ productId: product.id, quantity: 2 }],
      },
      actor,
      context,
    );
    expect(exitDraft.status).toBe('DRAFT');
    const unchangedBalance = await dataSource.getRepository(StockBalance).findOneByOrFail({
      companyId: company.id,
      locationId: destinationLocation.id,
      productId: product.id,
    });
    expect(unchangedBalance.quantity).toBe(3);

    const insufficientDraft = await stock.createExit(
      {
        locationId: destinationLocation.id,
        type: 'INTERNAL_CONSUMPTION',
        reason: 'Sortie supérieure au disponible',
        idempotencyKey: randomUUID(),
        items: [{ productId: product.id, quantity: 4 }],
      },
      actor,
      context,
    );
    await expect(stock.validateExit(insufficientDraft.id, actor, context)).rejects.toMatchObject({
      status: 400,
    });
    expect(
      await dataSource.getRepository(StockOperation).findOneByOrFail({ id: insufficientDraft.id }),
    ).toMatchObject({ status: 'DRAFT' });
    await stock.cancelExit(insufficientDraft.id, actor, context);

    const exit = await stock.validateExit(exitDraft.id, actor, context);
    expect(exit.status).toBe('POSTED');
    expect(exit.validatedById).toBe(user.id);
    const count = await stock.createCount(
      { locationId: sourceLocation.id },
      actor,
      context,
    );
    const countItem = count.items[0];
    await stock.updateCount(
      count.id,
      [{ productId: product.id, countedQuantity: 6 }],
      actor,
      context,
    );
    const validatedCount = await stock.validateCount(count.id, actor, context);

    const [sourceBalance, destinationBalance, currentProduct, alert, dashboard] =
      await Promise.all([
        dataSource.getRepository(StockBalance).findOneByOrFail({
          companyId: company.id,
          locationId: sourceLocation.id,
          productId: product.id,
        }),
        dataSource.getRepository(StockBalance).findOneByOrFail({
          companyId: company.id,
          locationId: destinationLocation.id,
          productId: product.id,
        }),
        productRepository.findOneByOrFail({ id: product.id }),
        stock.getAlerts({ locationId: sourceLocation.id }, actor, context),
        stock.getDashboard(
          {
            from: new Date().toISOString().slice(0, 10),
            to: new Date().toISOString().slice(0, 10),
            locationId: sourceLocation.id,
          },
          actor,
          context,
        ),
      ]);
    expect(sourceBalance.quantity).toBe(6);
    expect(destinationBalance.quantity).toBe(1);
    expect(currentProduct.stockQuantity).toBe(7);
    expect(validatedCount.status).toBe('VALIDATED');
    expect(countItem.expectedQuantity).toBe(7);
    expect(alert.items).toEqual([
      expect.objectContaining({ id: product.id, status: 'low', quantity: 6 }),
    ]);
    expect(dashboard.internalConsumption).toBe(0);
    expect(dashboard.belowMinimum).toBe(1);
    expect(dashboard.exits).toBe(1);

    const transferMovements = await dataSource.getRepository(StockMovement).find({
      where: { operationId: transfer.id },
    });
    expect(transferMovements.map((movement) => movement.type).sort()).toEqual([
      'TRANSFER_IN',
      'TRANSFER_OUT',
    ]);
    const exitMovements = await dataSource.getRepository(StockMovement).find({
      where: { operationId: exit.id },
    });
    expect(exitMovements).toHaveLength(1);
    const reversal = await stock.reverseExit(
      exit.id,
      { reason: 'Sortie saisie par erreur' },
      actor,
      context,
    );
    expect(reversal).toMatchObject({
      type: 'REVERSAL',
      status: 'POSTED',
      reversedFromId: exit.id,
    });
    expect(
      await dataSource.getRepository(StockOperation).findOneByOrFail({ id: exit.id }),
    ).toMatchObject({ status: 'REVERSED' });
    const restoredBalance = await dataSource.getRepository(StockBalance).findOneByOrFail({
      companyId: company.id,
      locationId: destinationLocation.id,
      productId: product.id,
    });
    expect(restoredBalance.quantity).toBe(3);
    await expect(
      stock.getMovement(transferMovements[0].id, actor, otherContext),
    ).rejects.toMatchObject({ status: 404 });

    const supplier = await dataSource.getRepository(Supplier).save(
      dataSource.getRepository(Supplier).create({
        companyId: company.id,
        name: `Stock test supplier ${randomUUID()}`,
        email: null,
        phone: null,
        address: null,
        fiscalNumber: null,
        paymentTerms: null,
        usualLeadTimeDays: null,
        isActive: true,
      }),
    );
    const catalogItem = await dataSource.getRepository(SupplierCatalogItem).save(
      dataSource.getRepository(SupplierCatalogItem).create({
        companyId: company.id,
        supplierId: supplier.id,
        productId: product.id,
        unitPrice: '2.00',
        packageName: null,
        packageQuantity: null,
        packagePrice: null,
        availableQuantity: null,
        minimumOrderQuantity: null,
        availabilityStatus: SupplierAvailabilityStatus.AVAILABLE,
      }),
    );
    const purchaseOrder = await dataSource.getRepository(PurchaseOrder).save(
      dataSource.getRepository(PurchaseOrder).create({
        companyId: company.id,
        reference: `PO-${randomUUID()}`,
        supplierId: supplier.id,
        createdById: user.id,
        createdByMembershipId: memberships[0].id,
        status: PurchaseOrderStatus.RECEIVED,
        total: '10.00',
        expectedDeliveryDate: null,
      }),
    );
    const purchaseOrderItem = await dataSource.getRepository(PurchaseOrderItem).save(
      dataSource.getRepository(PurchaseOrderItem).create({
        companyId: company.id,
        purchaseOrderId: purchaseOrder.id,
        catalogItemId: catalogItem.id,
        productId: product.id,
        productName: product.name,
        quantity: 5,
        baseQuantity: 5,
        unitLabel: 'pce',
        unitType: 'BASE',
        unitPrice: '2.00',
        subtotal: '10.00',
      }),
    );
    const receipt = await dataSource.getRepository(PurchaseReceipt).save(
      dataSource.getRepository(PurchaseReceipt).create({
        companyId: company.id,
        reference: `REC-${randomUUID()}`,
        purchaseOrderId: purchaseOrder.id,
        receivedById: user.id,
        receivedByMembershipId: memberships[0].id,
        status: PurchaseReceiptStatus.VALIDATED,
        receivedAt: new Date(),
        deliveryNote: null,
        observations: null,
        excessAuthorized: false,
        validatedAt: new Date(),
      }),
    );
    await dataSource.getRepository(PurchaseReceiptItem).save(
      dataSource.getRepository(PurchaseReceiptItem).create({
        companyId: company.id,
        purchaseReceiptId: receipt.id,
        purchaseOrderId: purchaseOrder.id,
        purchaseOrderItemId: purchaseOrderItem.id,
        productId: product.id,
        productName: product.name,
        acceptedQuantity: 5,
        rejectedQuantity: 0,
        observations: null,
      }),
    );

    const returnSources = await stock.getSupplierReturnSources(supplier.id, actor, context);
    expect(returnSources[0]).toMatchObject({
      id: receipt.id,
      items: [
        expect.objectContaining({
          productId: product.id,
          acceptedQuantity: 5,
          alreadyReturnedQuantity: 0,
          remainingQuantity: 5,
        }),
      ],
    });
    const supplierReturnDraft = await stock.createExit(
      {
        locationId: sourceLocation.id,
        type: 'SUPPLIER_RETURN',
        supplierId: supplier.id,
        purchaseReceiptId: receipt.id,
        reason: 'Retour de produits défectueux',
        idempotencyKey: randomUUID(),
        items: [{ productId: product.id, quantity: 2 }],
      },
      actor,
      context,
    );
    await expect(
      stock.createExit(
        {
          locationId: sourceLocation.id,
          type: 'SUPPLIER_RETURN',
          supplierId: supplier.id,
          purchaseReceiptId: receipt.id,
          reason: 'Retour au-delà de la quantité reçue',
          idempotencyKey: randomUUID(),
          items: [{ productId: product.id, quantity: 6 }],
        },
        actor,
        context,
      ),
    ).rejects.toMatchObject({ status: 400 });
    const postedSupplierReturn = await stock.validateExit(
      supplierReturnDraft.id,
      actor,
      context,
    );
    expect(postedSupplierReturn).toMatchObject({
      status: 'POSTED',
      type: 'SUPPLIER_RETURN',
      supplierId: supplier.id,
      purchaseReceiptId: receipt.id,
    });
    const remainingReturnSources = await stock.getSupplierReturnSources(
      supplier.id,
      actor,
      context,
    );
    expect(remainingReturnSources[0].items[0]).toMatchObject({
      alreadyReturnedQuantity: 2,
      remainingQuantity: 3,
    });
    await stock.reverseExit(
      postedSupplierReturn.id,
      { reason: 'Réception initialement déclarée à tort' },
      actor,
      context,
    );
    const restoredReturnSources = await stock.getSupplierReturnSources(
      supplier.id,
      actor,
      context,
    );
    expect(restoredReturnSources[0].items[0]).toMatchObject({
      alreadyReturnedQuantity: 0,
      remainingQuantity: 5,
    });
  });
});
