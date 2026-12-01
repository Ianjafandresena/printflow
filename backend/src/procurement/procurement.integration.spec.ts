import { NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DataSource, In } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/user-role.enum.js';
import { Company } from '../companies/entities/company.entity.js';
import { CompanyMembership } from '../companies/entities/company-membership.entity.js';
import { MembershipRole, MembershipStatus } from '../companies/company.enums.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { Product } from '../products/entities/product.entity.js';
import { StockMovement } from '../products/entities/stock-movement.entity.js';
import { StockBalance } from '../stock/entities/stock-balance.entity.js';
import { StockLocation } from '../stock/entities/stock-location.entity.js';
import { StockOperation } from '../stock/entities/stock-operation.entity.js';
import { StockValueSnapshot } from '../stock/entities/stock-value-snapshot.entity.js';
import { Supplier } from '../suppliers/entities/supplier.entity.js';
import { SupplierCatalogItem } from '../suppliers/entities/supplier-catalog-item.entity.js';
import { SuppliersService } from '../suppliers/suppliers.service.js';
import { CashMovement } from '../cash/entities/cash-movement.entity.js';
import { CashSession } from '../cash/entities/cash-session.entity.js';
import { PurchaseOrder } from './entities/purchase-order.entity.js';
import { PurchaseOrderItem } from './entities/purchase-order-item.entity.js';
import { PurchaseReceipt } from './entities/purchase-receipt.entity.js';
import { PurchaseReceiptItem } from './entities/purchase-receipt-item.entity.js';
import { SupplierInvoice } from './entities/supplier-invoice.entity.js';
import { SupplierPayment } from './entities/supplier-payment.entity.js';
import { ProcurementService } from './procurement.service.js';
import { PurchaseOrderStatus } from './purchase-order-status.enum.js';
import { PurchaseReceiptStatus } from './purchase-receipt-status.enum.js';
import { SupplierInvoiceStatus } from './supplier-invoice-status.enum.js';
import { Permission } from '../rbac/entities/permission.entity.js';
import { Role } from '../rbac/entities/role.entity.js';
import { RolePermission } from '../rbac/entities/role-permission.entity.js';
import { RoleScope } from '../rbac/role-scope.enum.js';
import { ROLE_SEEDS } from '../rbac/role-permission.matrix.js';

const databaseUrl = process.env.SAAS_TEST_DATABASE_URL;
const describeWithSaasDatabase = databaseUrl ? describe : describe.skip;
const companyPermissions = (role: MembershipRole) =>
  ROLE_SEEDS.find((seed) => seed.code === role)?.permissions ?? [];

describeWithSaasDatabase('Supplier and procurement company isolation (local PostgreSQL)', () => {
  let dataSource: DataSource;
  let suppliers: SuppliersService;
  let procurement: ProcurementService;
  const userIds: string[] = [];
  const companyIds: string[] = [];
  const productIds: string[] = [];
  const supplierIds: string[] = [];
  const catalogIds: string[] = [];
  const orderIds: string[] = [];
  const receiptIds: string[] = [];
  const invoiceIds: string[] = [];
  const paymentIds: string[] = [];
  const cashSessionIds: string[] = [];

  beforeAll(async () => {
    if (!databaseUrl) throw new Error('SAAS_TEST_DATABASE_URL is required.');
    const target = new URL(databaseUrl);
    if (
      !['localhost', '127.0.0.1', '::1'].includes(target.hostname.toLowerCase()) ||
      target.pathname !== '/printflow_saas_dev'
    ) {
      throw new Error('SaaS integration tests require the dedicated local database.');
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
        StockBalance,
        StockLocation,
        StockOperation,
        StockValueSnapshot,
        Supplier,
        SupplierCatalogItem,
        PurchaseOrder,
        PurchaseOrderItem,
        PurchaseReceipt,
        PurchaseReceiptItem,
        SupplierInvoice,
        SupplierPayment,
        CashSession,
        CashMovement,
        Role,
        Permission,
        RolePermission,
      ],
      synchronize: false,
    });
    await dataSource.initialize();
    suppliers = new SuppliersService(
      dataSource.getRepository(Supplier),
      dataSource.getRepository(SupplierCatalogItem),
      dataSource.getRepository(Product),
    );
    procurement = new ProcurementService(
      dataSource.getRepository(PurchaseOrder),
      dataSource,
    );
  });

  afterAll(async () => {
    if (dataSource?.isInitialized) {
      if (paymentIds.length) {
        await dataSource.getRepository(SupplierPayment).delete(paymentIds);
      }
      if (invoiceIds.length) {
        await dataSource.getRepository(SupplierInvoice).delete(invoiceIds);
      }
      if (receiptIds.length) {
        await dataSource.getRepository(PurchaseReceiptItem).delete({
          purchaseReceiptId: In(receiptIds),
        });
        await dataSource.getRepository(PurchaseReceipt).delete(receiptIds);
      }
      if (orderIds.length) {
        await dataSource.getRepository(PurchaseOrderItem).delete({
          purchaseOrderId: In(orderIds),
        });
        await dataSource.getRepository(PurchaseOrder).delete(orderIds);
      }
      if (cashSessionIds.length) {
        await dataSource.getRepository(CashSession).delete(cashSessionIds);
      }
      if (catalogIds.length) {
        await dataSource.getRepository(SupplierCatalogItem).delete(catalogIds);
      }
      if (supplierIds.length) {
        await dataSource.getRepository(Supplier).delete(supplierIds);
      }
      if (productIds.length) {
        await dataSource.getRepository(StockValueSnapshot).delete({
          companyId: In([...new Set(companyIds)]),
        });
        await dataSource.getRepository(StockMovement).delete({
          productId: In(productIds),
        });
        await dataSource.getRepository(StockBalance).delete({
          productId: In(productIds),
        });
        await dataSource.getRepository(StockOperation).delete({
          companyId: In([...new Set(companyIds)]),
        });
        await dataSource.getRepository(StockLocation).delete({
          companyId: In([...new Set(companyIds)]),
        });
        await dataSource.getRepository(Product).delete(productIds);
      }
      if (companyIds.length) await dataSource.getRepository(Company).delete(companyIds);
      if (userIds.length) await dataSource.getRepository(User).delete(userIds);
      await dataSource.destroy();
    }
  });

  it('isolates suppliers, catalog, orders, receipts, invoices, payments and stock actors', async () => {
    const users = dataSource.getRepository(User);
    const companies = dataSource.getRepository(Company);
    const memberships = dataSource.getRepository(CompanyMembership);
    const products = dataSource.getRepository(Product);
    const ownerRole = await dataSource.getRepository(Role).findOneByOrFail({
      code: MembershipRole.OWNER,
      scope: RoleScope.COMPANY,
    });

    const identities = await Promise.all(['A', 'B'].map((suffix) =>
      users.save(users.create({
        email: `procurement-${suffix}-${randomUUID()}@example.test`,
        passwordHash: 'not-used-by-this-test',
        firstName: 'Procurement',
        lastName: suffix,
        role: UserRole.EMPLOYEE,
        isActive: true,
        isApproved: true,
      })),
    ));
    userIds.push(...identities.map(({ id }) => id));

    const companyRows = await Promise.all(['A', 'B'].map((suffix) =>
      companies.save(companies.create({ name: `Procurement test ${suffix}` })),
    ));
    companyIds.push(...companyRows.map(({ id }) => id));

    const membershipsByCompany = await Promise.all(companyRows.map((company, index) =>
      memberships.save(memberships.create({
        companyId: company.id,
        userId: identities[index].id,
        role: MembershipRole.OWNER,
        roleId: ownerRole.id,
        roleScope: RoleScope.COMPANY,
        status: MembershipStatus.ACTIVE,
      })),
    ));
    const contexts: CompanyRequestContext[] = companyRows.map((company, index) => ({
      companyId: company.id,
      companyName: company.name,
      membershipId: membershipsByCompany[index].id,
      sessionId: randomUUID(),
      userId: identities[index].id,
      role: MembershipRole.OWNER,
      roleId: ownerRole.id,
      permissions: companyPermissions(MembershipRole.OWNER),
    }));
    const actors = identities.map((user) => ({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: UserRole.ADMIN,
    }));

    const productRows = await Promise.all(contexts.map((context, index) =>
      products.save(products.create({
        companyId: context.companyId,
        sku: 'SHARED-SKU',
        name: `Product ${index}`,
        category: null,
        unitCode: 'PCE',
        packageName: null,
        packageQuantity: null,
        packagePrice: null,
        description: null,
        imageDataUrl: null,
        unitPrice: '25.00',
        averageCost: null,
        stockQuantity: 0,
        isStockTracked: true,
        minimumStock: 0,
        maximumStock: null,
        isActive: true,
      })),
    ));
    productIds.push(...productRows.map(({ id }) => id));

    const supplierRows = await Promise.all(contexts.map((context, index) =>
      suppliers.create({ name: `Supplier ${index}` }, context),
    ));
    supplierIds.push(...supplierRows.map(({ id }) => id));

    const catalogRows = await Promise.all(contexts.map((context, index) =>
      suppliers.addCatalogItem(
        supplierRows[index].id,
        { productId: productRows[index].id, unitPrice: 25 },
        context,
      ),
    ));
    catalogIds.push(...catalogRows.map(({ id }) => id));

    const companyASuppliers = await suppliers.findAll(false, contexts[0]);
    expect(companyASuppliers.map(({ id }) => id)).toContain(supplierRows[0].id);
    expect(companyASuppliers.map(({ id }) => id)).not.toContain(supplierRows[1].id);
    await expect(
      suppliers.findCatalog(supplierRows[1].id, contexts[0]),
    ).rejects.toBeInstanceOf(NotFoundException);
    await expect(
      suppliers.addCatalogItem(
        supplierRows[0].id,
        { productId: productRows[1].id, unitPrice: 25 },
        contexts[0],
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    const createOrderInput = (index: number) => ({
      supplierId: supplierRows[index].id,
      items: [{ catalogItemId: catalogRows[index].id, quantity: 2 }],
    });
    const order = await procurement.create(
      createOrderInput(0),
      actors[0],
      contexts[0],
    );
    const otherCompanyOrder = await procurement.create(
      createOrderInput(1),
      actors[1],
      contexts[1],
    );
    orderIds.push(order.id, otherCompanyOrder.id);
    expect((await procurement.findAll(contexts[0])).map(({ id }) => id)).toEqual([
      order.id,
    ]);
    expect((await procurement.findAll(contexts[1])).map(({ id }) => id)).toEqual([
      otherCompanyOrder.id,
    ]);
    expect(await suppliers.findAll()).toEqual([]);
    await expect(
      suppliers.findCatalog(supplierRows[0].id),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(await procurement.findAll()).toEqual([]);
    await expect(
      procurement.create(createOrderInput(1), actors[0], contexts[0]),
    ).rejects.toBeInstanceOf(NotFoundException);
    await expect(
      procurement.updateStatus(
        order.id,
        { status: PurchaseOrderStatus.CANCELLED },
        actors[1],
        contexts[1],
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    const directCrossCompanyOrder = await dataSource
      .getRepository(PurchaseOrder)
      .save(dataSource.getRepository(PurchaseOrder).create({
        companyId: contexts[0].companyId,
        reference: `APP-${randomUUID()}`,
        supplierId: supplierRows[1].id,
        createdById: actors[0].id,
        createdByMembershipId: contexts[0].membershipId,
        status: PurchaseOrderStatus.DRAFT,
        total: '0.00',
      }))
      .catch((error: unknown) => error);
    expect(directCrossCompanyOrder).toMatchObject({
      driverError: { constraint: 'purchase_orders_company_supplier_fk' },
    });
    const directCrossCompanyOrderItem = await dataSource
      .getRepository(PurchaseOrderItem)
      .save(dataSource.getRepository(PurchaseOrderItem).create({
        companyId: contexts[0].companyId,
        purchaseOrderId: order.id,
        catalogItemId: catalogRows[1].id,
        productId: productRows[1].id,
        productName: 'Foreign product',
        quantity: 1,
        baseQuantity: 1,
        unitLabel: 'pce',
        unitType: 'BASE',
        unitPrice: '25.00',
        subtotal: '25.00',
      }))
      .catch((error: unknown) => error);
    expect(directCrossCompanyOrderItem).toMatchObject({
      driverError: {
        code: '23503',
        constraint: 'purchase_order_items_company_catalog_product_fk',
      },
    });

    let activeOrder = order;
    for (const status of [
      PurchaseOrderStatus.PENDING_VALIDATION,
      PurchaseOrderStatus.VALIDATED,
      PurchaseOrderStatus.SENT,
    ]) {
      activeOrder = await procurement.updateStatus(
        order.id,
        { status },
        actors[0],
        contexts[0],
      );
    }
    const orderItemId = activeOrder.items[0].id;
    const receipt = await procurement.createReceipt(
      order.id,
      {
        items: [{
          purchaseOrderItemId: orderItemId,
          acceptedQuantity: 2,
          rejectedQuantity: 0,
        }],
      },
      actors[0],
      contexts[0],
    );
    receiptIds.push(receipt.id);
    expect(
      (await products.findOneByOrFail({ id: productRows[0].id })).stockQuantity,
    ).toBe(0);
    const foreignOrderItem = otherCompanyOrder.items[0];
    const directCrossCompanyReceiptItem = await dataSource
      .getRepository(PurchaseReceiptItem)
      .save(dataSource.getRepository(PurchaseReceiptItem).create({
        companyId: contexts[0].companyId,
        purchaseReceiptId: receipt.id,
        purchaseOrderId: otherCompanyOrder.id,
        purchaseOrderItemId: foreignOrderItem.id,
        productId: foreignOrderItem.productId,
        productName: foreignOrderItem.productName,
        acceptedQuantity: 1,
        rejectedQuantity: 0,
      }))
      .catch((error: unknown) => error);
    expect(directCrossCompanyReceiptItem).toMatchObject({
      driverError: { code: '23503' },
    });
    await procurement.updateReceiptStatus(
      order.id,
      receipt.id,
      PurchaseReceiptStatus.VALIDATED,
      actors[0],
      contexts[0],
    );
    expect(
      (await products.findOneByOrFail({ id: productRows[0].id })).stockQuantity,
    ).toBe(2);
    const stockBalance = await dataSource
      .getRepository(StockBalance)
      .findOneByOrFail({
        companyId: contexts[0].companyId,
        productId: productRows[0].id,
      });
    expect(stockBalance.quantity).toBe(2);

    const stockMovement = await dataSource.getRepository(StockMovement).findOne({
      where: { productId: productRows[0].id, reference: receipt.reference },
      select: {
        id: true,
        companyId: true,
        createdById: true,
        createdByMembershipId: true,
      },
    });
    expect(stockMovement).toMatchObject({
      companyId: contexts[0].companyId,
      createdById: actors[0].id,
      createdByMembershipId: contexts[0].membershipId,
    });

    const invoice = await procurement.createInvoice(
      order.id,
      { invoiceNumber: `INV-${randomUUID()}`, total: 50 },
      actors[0],
      contexts[0],
    );
    invoiceIds.push(invoice.id);
    const directCrossCompanyInvoice = await dataSource
      .getRepository(SupplierInvoice)
      .save(dataSource.getRepository(SupplierInvoice).create({
        companyId: contexts[0].companyId,
        purchaseOrderId: order.id,
        supplierId: supplierRows[1].id,
        invoiceNumber: `FOREIGN-${randomUUID()}`,
        total: '1.00',
        status: SupplierInvoiceStatus.TO_VERIFY,
        invoiceDate: null,
        dueDate: null,
        observations: null,
        createdById: actors[0].id,
        createdByMembershipId: contexts[0].membershipId,
      }))
      .catch((error: unknown) => error);
    expect(directCrossCompanyInvoice).toMatchObject({
      driverError: {
        code: '23503',
        constraint: 'supplier_invoices_company_order_supplier_fk',
      },
    });
    const validatedInvoice = await procurement.updateInvoiceStatus(
      invoice.id,
      { status: SupplierInvoiceStatus.VALIDATED },
      contexts[0],
    );
    expect(validatedInvoice.status).toBe(SupplierInvoiceStatus.VALIDATED);
    const payment = await procurement.createPayment(
      invoice.id,
      { amount: 50, paymentMethod: 'BANK_TRANSFER' },
      actors[0],
      contexts[0],
    );
    paymentIds.push(payment.id);
    await expect(
      procurement.createPayment(
        invoice.id,
        { amount: 1, paymentMethod: 'BANK_TRANSFER' },
        actors[1],
        contexts[1],
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    const persistedPayment = await dataSource.getRepository(SupplierPayment).findOne({
      where: { id: payment.id },
      select: { id: true, companyId: true, createdById: true, createdByMembershipId: true },
    });
    expect(persistedPayment).toMatchObject({
      companyId: contexts[0].companyId,
      createdById: actors[0].id,
      createdByMembershipId: contexts[0].membershipId,
    });
    const foreignCashSession = await dataSource
      .getRepository(CashSession)
      .save(dataSource.getRepository(CashSession).create({
        companyId: contexts[1].companyId,
        openedById: actors[1].id,
        openedByMembershipId: contexts[1].membershipId,
        openingBalance: '100.00',
      }));
    cashSessionIds.push(foreignCashSession.id);
    const directCrossCompanyCashMovement = await dataSource
      .getRepository(CashMovement)
      .save(dataSource.getRepository(CashMovement).create({
        companyId: contexts[1].companyId,
        sessionId: foreignCashSession.id,
        type: 'SUPPLIER_PAYMENT',
        direction: 'OUT',
        amount: '1.00',
        reference: payment.id,
        sourceSupplierPaymentId: payment.id,
        reason: 'cross-company test',
        createdById: actors[1].id,
        createdByMembershipId: contexts[1].membershipId,
      }))
      .catch((error: unknown) => error);
    expect(directCrossCompanyCashMovement).toMatchObject({
      driverError: {
        code: '23503',
        constraint: 'cash_movements_company_supplier_payment_fk',
      },
    });
    await expect(
      procurement.updateInvoiceStatus(
        invoice.id,
        { status: SupplierInvoiceStatus.DISPUTED },
        contexts[1],
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    await expect(
      procurement.updateDraft(
        order.id,
        { items: [] },
        actors[1],
        contexts[1],
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect((await procurement.findAll(contexts[0]))[0].status).toBe(
      PurchaseOrderStatus.RECEIVED,
    );
    expect(directCrossCompanyOrder).toMatchObject({
      driverError: { code: '23503' },
    });
  });
});
