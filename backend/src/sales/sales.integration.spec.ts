import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DataSource, In } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/user-role.enum.js';
import { Company } from '../companies/entities/company.entity.js';
import { CompanyMembership } from '../companies/entities/company-membership.entity.js';
import {
  MembershipRole,
  MembershipStatus,
} from '../companies/company.enums.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { Product } from '../products/entities/product.entity.js';
import { StockMovement } from '../products/entities/stock-movement.entity.js';
import { StockBalance } from '../stock/entities/stock-balance.entity.js';
import { StockLocation } from '../stock/entities/stock-location.entity.js';
import { StockOperation } from '../stock/entities/stock-operation.entity.js';
import { StockValueSnapshot } from '../stock/entities/stock-value-snapshot.entity.js';
import { defaultStockLocationId } from '../stock/stock-engine.js';
import { ProductsService } from '../products/products.service.js';
import { ProductCategory } from '../product-categories/entities/product-category.entity.js';
import { ProductCategoriesService } from '../product-categories/product-categories.service.js';
import { CashMovement } from '../cash/entities/cash-movement.entity.js';
import { CashSession } from '../cash/entities/cash-session.entity.js';
import { CashService } from '../cash/cash.service.js';
import { PrintingJob } from '../printing/entities/printing-job.entity.js';
import { PrintingRate } from '../printing/entities/printing-rate.entity.js';
import { PrintingRefund } from '../printing/entities/printing-refund.entity.js';
import { PrintingRatesService } from '../printing/printing-rates.service.js';
import { PrintingService } from '../printing/printing.service.js';
import { PrintingJobStatus } from '../printing/printing-status.enum.js';
import { DashboardService } from '../dashboard/dashboard.service.js';
import { SaleItem } from './entities/sale-item.entity.js';
import { SaleRefund } from './entities/sale-refund.entity.js';
import { Sale } from './entities/sale.entity.js';
import { PaymentMethod } from './sale-status.enum.js';
import { SalesService } from './sales.service.js';
import { Permission } from '../rbac/entities/permission.entity.js';
import { Role } from '../rbac/entities/role.entity.js';
import { RolePermission } from '../rbac/entities/role-permission.entity.js';
import { RoleScope } from '../rbac/role-scope.enum.js';
import { ROLE_SEEDS } from '../rbac/role-permission.matrix.js';

const databaseUrl = process.env.SAAS_TEST_DATABASE_URL;
const describeWithSaasDatabase = databaseUrl ? describe : describe.skip;
const companyPermissions = (role: MembershipRole) =>
  ROLE_SEEDS.find((seed) => seed.code === role)?.permissions ?? [];

describeWithSaasDatabase('Sales company isolation (local PostgreSQL)', () => {
  let dataSource: DataSource;
  const userIds: string[] = [];
  const companyIds: string[] = [];
  const productIds: string[] = [];
  const categoryIds: string[] = [];
  const saleIds: string[] = [];
  const saleItemIds: string[] = [];
  const refundIds: string[] = [];
  const sessionIds: string[] = [];
  const printingRateIds: string[] = [];
  const printingJobIds: string[] = [];
  const printingRefundIds: string[] = [];

  beforeAll(async () => {
    if (!databaseUrl) throw new Error('SAAS_TEST_DATABASE_URL is required.');
    const target = new URL(databaseUrl);
    if (
      !['localhost', '127.0.0.1', '::1'].includes(target.hostname.toLowerCase()) ||
      target.pathname !== '/printflow_saas_dev'
    ) {
      throw new Error('Sales integration tests require the dedicated local database.');
    }

    dataSource = new DataSource({
      type: 'postgres',
      url: databaseUrl,
      entities: [
        User,
        Company,
        CompanyMembership,
        Product,
        ProductCategory,
        StockMovement,
        StockBalance,
        StockLocation,
        StockOperation,
        StockValueSnapshot,
        Sale,
        SaleItem,
        SaleRefund,
        CashSession,
        CashMovement,
        PrintingJob,
        PrintingRate,
        PrintingRefund,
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
  });

  afterAll(async () => {
    if (!dataSource?.isInitialized) return;
    if (sessionIds.length) {
      await dataSource
        .getRepository(CashMovement)
        .delete({ sessionId: In([...new Set(sessionIds)]) });
    }
    if (printingRefundIds.length) {
      await dataSource
        .getRepository(PrintingRefund)
        .delete({ id: In([...new Set(printingRefundIds)]) });
    }
    if (printingJobIds.length) {
      await dataSource
        .getRepository(PrintingJob)
        .delete({ id: In([...new Set(printingJobIds)]) });
    }
    if (printingRateIds.length) {
      await dataSource
        .getRepository(PrintingRate)
        .delete({ id: In([...new Set(printingRateIds)]) });
    }
    if (refundIds.length) {
      await dataSource
        .getRepository(SaleRefund)
        .delete({ id: In([...new Set(refundIds)]) });
    }
    if (saleItemIds.length) {
      await dataSource
        .getRepository(SaleItem)
        .delete({ id: In([...new Set(saleItemIds)]) });
    }
    if (saleIds.length) {
      await dataSource.getRepository(Sale).delete({ id: In([...new Set(saleIds)]) });
    }
    if (productIds.length) {
      await dataSource.getRepository(StockValueSnapshot).delete({
        companyId: In([...new Set(companyIds)]),
      });
      await dataSource
        .getRepository(StockMovement)
        .delete({ productId: In([...new Set(productIds)]) });
      await dataSource
        .getRepository(StockBalance)
        .delete({ productId: In([...new Set(productIds)]) });
      await dataSource.getRepository(StockOperation).delete({
        companyId: In([...new Set(companyIds)]),
      });
    }
    if (sessionIds.length) {
      await dataSource
        .getRepository(CashSession)
        .delete({ id: In([...new Set(sessionIds)]) });
    }
    if (productIds.length) {
      await dataSource
        .getRepository(Product)
        .delete({ id: In([...new Set(productIds)]) });
    }
    if (categoryIds.length) {
      await dataSource
        .getRepository(ProductCategory)
        .delete({ id: In([...new Set(categoryIds)]) });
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

  it('scopes sales, products, refunds, idempotency, stock, and cash to the selected company', async () => {
    const users = dataSource.getRepository(User);
    const user = await users.save(
      users.create({
        email: `sales-${randomUUID()}@example.test`,
        passwordHash: 'not-used-by-this-test',
        firstName: 'Sales',
        lastName: 'Owner',
        role: UserRole.EMPLOYEE,
        isActive: true,
        isApproved: true,
      }),
    );
    userIds.push(user.id);

    const companyRepository = dataSource.getRepository(Company);
    const firstCompany = await companyRepository.save(
      companyRepository.create({ name: `Sales A ${randomUUID()}` }),
    );
    const secondCompany = await companyRepository.save(
      companyRepository.create({ name: `Sales B ${randomUUID()}` }),
    );
    companyIds.push(firstCompany.id, secondCompany.id);

    const memberships = dataSource.getRepository(CompanyMembership);
    const ownerRole = await dataSource.getRepository(Role).findOneByOrFail({
      code: MembershipRole.OWNER,
      scope: RoleScope.COMPANY,
    });
    const firstMembership = await memberships.save(
      memberships.create({
        companyId: firstCompany.id,
        userId: user.id,
        role: MembershipRole.OWNER,
        roleId: ownerRole.id,
        roleScope: RoleScope.COMPANY,
        status: MembershipStatus.ACTIVE,
      }),
    );
    const secondMembership = await memberships.save(
      memberships.create({
        companyId: secondCompany.id,
        userId: user.id,
        role: MembershipRole.OWNER,
        roleId: ownerRole.id,
        roleScope: RoleScope.COMPANY,
        status: MembershipStatus.ACTIVE,
      }),
    );
    const actor = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: UserRole.ADMIN,
    };
    const contexts: CompanyRequestContext[] = [
      {
        companyId: firstCompany.id,
        companyName: firstCompany.name,
        membershipId: firstMembership.id,
        sessionId: randomUUID(),
        userId: user.id,
        role: MembershipRole.OWNER,
        roleId: ownerRole.id,
        permissions: companyPermissions(MembershipRole.OWNER),
      },
      {
        companyId: secondCompany.id,
        companyName: secondCompany.name,
        membershipId: secondMembership.id,
        sessionId: randomUUID(),
        userId: user.id,
        role: MembershipRole.OWNER,
        roleId: ownerRole.id,
        permissions: companyPermissions(MembershipRole.OWNER),
      },
    ];

    const categories = dataSource.getRepository(ProductCategory);
    const category = await categories.save(
      categories.create({
        companyId: firstCompany.id,
        name: `Category ${randomUUID()}`,
      }),
    );
    categoryIds.push(category.id);

    const products = dataSource.getRepository(Product);
    const sharedSku = `SALE-${randomUUID()}`;
    const productDetails = {
      sku: sharedSku,
      name: 'Shared SKU',
      unitCode: 'PCE',
      packageName: null,
      packageQuantity: null,
      packagePrice: null,
      description: null,
      imageDataUrl: null,
      unitPrice: '10.00',
      averageCost: '4.00',
      stockQuantity: 10,
      minimumStock: 0,
      maximumStock: null,
      isActive: true,
    };
    const firstProduct = await products.save(
      products.create({
        ...productDetails,
        companyId: firstCompany.id,
        category: category.name,
      }),
    );
    const secondProduct = await products.save(
      products.create({
        ...productDetails,
        companyId: secondCompany.id,
      }),
    );
    productIds.push(firstProduct.id, secondProduct.id);
    expect(firstProduct.sku).toBe(secondProduct.sku);
    const stockLocations = dataSource.getRepository(StockLocation);
    const firstLocationId = await defaultStockLocationId(
      dataSource.manager,
      contexts[0],
    );
    const secondLocationId = await defaultStockLocationId(
      dataSource.manager,
      contexts[1],
    );
    const firstLocation = await stockLocations.findOneByOrFail({ id: firstLocationId });
    const secondLocation = await stockLocations.findOneByOrFail({ id: secondLocationId });
    await dataSource.getRepository(StockBalance).save([
      dataSource.getRepository(StockBalance).create({
        companyId: firstCompany.id,
        locationId: firstLocation.id,
        productId: firstProduct.id,
        quantity: 10,
      }),
      dataSource.getRepository(StockBalance).create({
        companyId: secondCompany.id,
        locationId: secondLocation.id,
        productId: secondProduct.id,
        quantity: 10,
      }),
    ]);

    const cashService = new CashService(
      dataSource.getRepository(CashSession),
      dataSource.getRepository(CashMovement),
      dataSource.getRepository(Sale),
      dataSource.getRepository(PrintingJob),
      dataSource.getRepository(SaleRefund),
      dataSource.getRepository(PrintingRefund),
      dataSource,
    );
    const salesService = new SalesService(
      dataSource.getRepository(Sale),
      dataSource,
      cashService,
    );
    const productsService = new ProductsService(
      dataSource.getRepository(Product),
      dataSource.getRepository(ProductCategory),
      dataSource,
    );
    const categoriesService = new ProductCategoriesService(
      dataSource.getRepository(ProductCategory),
    );
    const printingRatesService = new PrintingRatesService(
      dataSource.getRepository(PrintingRate),
    );
    const printingService = new PrintingService(
      dataSource.getRepository(PrintingJob),
      dataSource,
      cashService,
    );
    const dashboardService = new DashboardService(
      dataSource.getRepository(Sale),
      dataSource.getRepository(PrintingJob),
      dataSource.getRepository(User),
      dataSource.getRepository(CompanyMembership),
    );
    const firstSession = await cashService.open(
      { openingBalance: 0 },
      actor,
      contexts[0],
    );
    sessionIds.push(firstSession.id);
    const secondSession = await cashService.open(
      { openingBalance: 0 },
      actor,
      contexts[1],
    );
    sessionIds.push(secondSession.id);
    expect(firstSession.id).not.toBe(secondSession.id);
    const reportDay = new Date().toISOString().slice(0, 10);
    const legacyReportBefore = await cashService.report(reportDay, reportDay);

    const sessions = dataSource.getRepository(CashSession);
    await expect(
      sessions.save(
        sessions.create({
          companyId: firstCompany.id,
          openedByMembershipId: secondMembership.id,
          openedById: user.id,
          openingBalance: '0.00',
          closedAt: new Date(),
        }),
      ),
    ).rejects.toMatchObject({ driverError: { code: '23503' } });

    const sharedIdempotencyKey = randomUUID();
    const createSale = (productId: string) => ({
      idempotencyKey: sharedIdempotencyKey,
      paymentMethod: 'CASH' as const,
      items: [{ productId, quantity: 1 }],
    });
    const [firstSale, firstSaleRetry] = await Promise.all([
      salesService.create(createSale(firstProduct.id), actor, contexts[0]),
      salesService.create(createSale(firstProduct.id), actor, contexts[0]),
    ]);
    expect(firstSaleRetry.id).toBe(firstSale.id);
    saleIds.push(firstSale.id);
    saleItemIds.push(...firstSale.items.map((item) => item.id));
    const secondSale = await salesService.create(
      createSale(secondProduct.id),
      actor,
      contexts[1],
    );
    saleIds.push(secondSale.id);
    saleItemIds.push(...secondSale.items.map((item) => item.id));

    const employee = await users.save(
      users.create({
        email: `sales-employee-${randomUUID()}@example.test`,
        passwordHash: 'not-used-by-this-test',
        firstName: 'Sales',
        lastName: 'Employee',
        role: UserRole.EMPLOYEE,
        isActive: true,
        isApproved: true,
      }),
    );
    userIds.push(employee.id);
    const employeeRole = await dataSource.getRepository(Role).findOneByOrFail({
      code: MembershipRole.EMPLOYEE,
      scope: RoleScope.COMPANY,
    });
    const employeeMembership = await memberships.save(
      memberships.create({
        companyId: firstCompany.id,
        userId: employee.id,
        role: MembershipRole.EMPLOYEE,
        roleId: employeeRole.id,
        roleScope: RoleScope.COMPANY,
        status: MembershipStatus.ACTIVE,
      }),
    );
    const employeeActor = {
      id: employee.id,
      email: employee.email,
      firstName: employee.firstName,
      lastName: employee.lastName,
      role: UserRole.EMPLOYEE,
    };
    const employeeContext: CompanyRequestContext = {
      ...contexts[0],
      membershipId: employeeMembership.id,
      userId: employee.id,
      role: MembershipRole.EMPLOYEE,
      roleId: employeeRole.id,
      permissions: companyPermissions(MembershipRole.EMPLOYEE),
    };
    const employeeSale = await salesService.create(
      { ...createSale(firstProduct.id), idempotencyKey: randomUUID() },
      employeeActor,
      employeeContext,
    );
    saleIds.push(employeeSale.id);
    saleItemIds.push(...employeeSale.items.map((item) => item.id));
    expect(employeeSale.items[0].unitCost).toBeNull();
    expect(employeeSale.items[0].product?.averageCost).toBeNull();
    expect(
      await productsService.findAll(
        employeeActor,
        false,
        firstCompany.id,
        employeeContext,
      ),
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: firstProduct.id, averageCost: null }),
      ]),
    );
    await expect(
      salesService.findOne(firstSale.id, employeeActor, employeeContext),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      salesService.refund(
        employeeSale.id,
        { reason: 'employee refund attempt' },
        employeeActor,
        employeeContext,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);

    const saleRepository = dataSource.getRepository(Sale);
    await expect(
      saleRepository.save(
        saleRepository.create({
          companyId: secondCompany.id,
          employeeMembershipId: firstMembership.id,
          employeeId: user.id,
          idempotencyKey: null,
          reference: `INVALID-${randomUUID().slice(0, 20)}`,
          customerName: null,
          paymentMethod: 'CASH',
          status: 'PAID',
          total: '1.00',
        }),
      ),
    ).rejects.toMatchObject({ driverError: { code: '23503' } });

    expect(firstSale.id).not.toBe(secondSale.id);
    expect(firstSale.total).toBe('10.00');
    expect(
      await salesService.findAll(actor, contexts[0]),
    ).toHaveLength(2);
    expect(
      await salesService.findAll(actor, contexts[1]),
    ).toHaveLength(1);
    expect(await salesService.findAll(actor)).toEqual([]);
    expect(await productsService.findAll(actor)).toEqual([]);
    expect(await productsService.findStockMovements()).toEqual([]);
    expect(await categoriesService.findAll()).toEqual([]);
    await expect(
      salesService.findOne(firstSale.id, actor, contexts[1]),
    ).rejects.toBeInstanceOf(NotFoundException);
    await expect(
      salesService.create(
        { ...createSale(secondProduct.id), idempotencyKey: randomUUID() },
        actor,
        contexts[0],
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    const saleItems = dataSource.getRepository(SaleItem);
    await expect(
      saleItems.save(
        saleItems.create({
          companyId: firstCompany.id,
          saleId: firstSale.id,
          productId: secondProduct.id,
          productName: secondProduct.name,
          quantity: 1,
          baseQuantity: 1,
          unitLabel: 'pce',
          unitPrice: '10.00',
          unitCost: '4.00',
          subtotal: '10.00',
        }),
      ),
    ).rejects.toMatchObject({ driverError: { code: '23514' } });

    await expect(
      salesService.refund(firstSale.id, { reason: 'wrong tenant' }, actor, contexts[1]),
    ).rejects.toBeInstanceOf(NotFoundException);
    const saleRefunds = dataSource.getRepository(SaleRefund);
    await expect(
      saleRefunds.save(
        saleRefunds.create({
          companyId: secondCompany.id,
          saleId: firstSale.id,
          amount: '10.00',
          paymentMethod: 'CASH',
          reason: 'cross-company attempt',
          refundedById: user.id,
          refundedByMembershipId: secondMembership.id,
        }),
      ),
    ).rejects.toMatchObject({ driverError: { code: '23514' } });

    const refundedSale = await salesService.refund(
      firstSale.id,
      { reason: 'customer return' },
      actor,
      contexts[0],
    );
    expect(refundedSale.status).toBe('REFUNDED');
    const savedRefund = await saleRefunds.findOneByOrFail({
      saleId: firstSale.id,
      companyId: firstCompany.id,
    });
    refundIds.push(savedRefund.id);
    const cashMovements = dataSource.getRepository(CashMovement);
    await expect(
      cashMovements.save(
        cashMovements.create({
          companyId: firstCompany.id,
          sessionId: firstSession.id,
          type: 'ADJUSTMENT',
          direction: 'IN',
          amount: '1.00',
          reference: null,
          reason: 'wrong membership',
          createdById: user.id,
          createdByMembershipId: secondMembership.id,
          sourceSaleId: null,
        }),
      ),
    ).rejects.toMatchObject({ driverError: { code: '23503' } });
    const savedCashMovements = await cashMovements.find({
      where: [
        { sessionId: firstSession.id },
        { sessionId: secondSession.id },
      ],
    });
    expect(savedCashMovements.filter((movement) => movement.sessionId === firstSession.id))
      .toHaveLength(3);
    expect(savedCashMovements.filter((movement) => movement.sessionId === secondSession.id))
      .toHaveLength(1);

    await expect(
      cashMovements.save(
        cashMovements.create({
          companyId: firstCompany.id,
          sessionId: firstSession.id,
          type: 'SALE',
          direction: 'IN',
          amount: '1.00',
          reference: 'cross-company sale',
          reason: null,
          createdById: user.id,
          createdByMembershipId: firstMembership.id,
          sourceSaleId: secondSale.id,
        }),
      ),
    ).rejects.toMatchObject({ driverError: { code: '23514' } });

    const [firstProductAfterRefund, secondProductAfterSale] = await Promise.all([
      products.findOneByOrFail({ id: firstProduct.id }),
      products.findOneByOrFail({ id: secondProduct.id }),
    ]);
    expect(firstProductAfterRefund.stockQuantity).toBe(8);
    expect(secondProductAfterSale.stockQuantity).toBe(9);
    const firstProductMovements = await dataSource
      .getRepository(StockMovement)
      .findBy({ productId: firstProduct.id });
    expect(firstProductMovements).toHaveLength(2);
    expect(firstProductMovements.every((movement) => movement.type === 'SALE')).toBe(true);
    await expect(
      cashService.current(contexts[0]),
    ).resolves.toMatchObject({ session: { id: firstSession.id } });
    await expect(
      cashService.current(contexts[1]),
    ).resolves.toMatchObject({ session: { id: secondSession.id } });
    const [firstHistory, secondHistory, firstSessions, secondSessions] =
      await Promise.all([
        cashService.findMovementHistory(firstCompany.id),
        cashService.findMovementHistory(secondCompany.id),
        cashService.findRecentSessions(firstCompany.id),
        cashService.findRecentSessions(secondCompany.id),
      ]);
    expect(firstHistory.map((movement) => movement.sessionId)).toEqual([
      firstSession.id,
      firstSession.id,
        firstSession.id,
    ]);
    expect(secondHistory.map((movement) => movement.sessionId)).toEqual([
      secondSession.id,
    ]);
    expect(firstSessions.map((session) => session.id)).toEqual([
      firstSession.id,
    ]);
    expect(secondSessions.map((session) => session.id)).toEqual([
      secondSession.id,
    ]);

    const firstRate = await printingRatesService.create(
      {
        serviceType: 'Photocopie',
        paperFormat: 'A4',
        colorMode: 'BW',
        pricePerPage: 2,
      },
      contexts[0],
    );
    const secondRate = await printingRatesService.create(
      {
        serviceType: 'Photocopie',
        paperFormat: 'A4',
        colorMode: 'BW',
        pricePerPage: 3,
      },
      contexts[1],
    );
    printingRateIds.push(firstRate.id, secondRate.id);
    expect(
      (await printingRatesService.findAll(false, contexts[0])).map(
        (rate) => rate.id,
      ),
    ).toEqual([firstRate.id]);
    expect(
      (await printingRatesService.findAll(false, contexts[1])).map(
        (rate) => rate.id,
      ),
    ).toEqual([secondRate.id]);
    await expect(
      printingRatesService.update(
        secondRate.id,
        { isActive: false },
        contexts[0],
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
    const sharedPrintingKey = randomUUID();
    const firstJob = await printingService.create(
      {
        idempotencyKey: sharedPrintingKey,
        title: 'Photocopie client A',
        rateId: firstRate.id,
        pageCount: 2,
        copies: 1,
        paymentMethod: PaymentMethod.CASH,
      },
      actor,
      contexts[0],
    );
    const secondJob = await printingService.create(
      {
        idempotencyKey: sharedPrintingKey,
        title: 'Photocopie client B',
        rateId: secondRate.id,
        pageCount: 2,
        copies: 1,
        paymentMethod: PaymentMethod.CREDIT,
      },
      actor,
      contexts[1],
    );
    printingJobIds.push(firstJob.id, secondJob.id);
    expect(secondJob.id).not.toBe(firstJob.id);
    expect(firstJob.price).toBe('4.00');
    expect(secondJob.price).toBe('6.00');
    expect(
      (await printingService.findAll(actor, contexts[0])).map((job) => job.id),
    ).toEqual([firstJob.id]);
    expect(
      (await printingService.findAll(actor, contexts[1])).map((job) => job.id),
    ).toEqual([secondJob.id]);

    await expect(
      printingService.create(
        {
          idempotencyKey: randomUUID(),
          title: 'Tarif de l’autre entreprise',
          rateId: secondRate.id,
          pageCount: 1,
          copies: 1,
          paymentMethod: PaymentMethod.CASH,
        },
        actor,
        contexts[0],
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
    await expect(
      printingService.collectPayment(
        firstJob.id,
        { paymentMethod: PaymentMethod.CASH },
        actor,
        contexts[1],
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
    await expect(
      printingService.updateStatus(
        firstJob.id,
        { status: PrintingJobStatus.IN_PROGRESS },
        actor,
        contexts[1],
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
    await expect(
      printingService.refund(
        firstJob.id,
        { reason: 'Tentative inter-entreprise' },
        actor,
        contexts[1],
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    await expect(
      dataSource.getRepository(PrintingJob).save(
        dataSource.getRepository(PrintingJob).create({
          companyId: firstCompany.id,
          employeeMembershipId: secondMembership.id,
          employeeId: user.id,
          reference: `INVALID-${randomUUID().slice(0, 20)}`,
          title: 'Membership incohérent',
          description: null,
          customerName: null,
          idempotencyKey: null,
          rateId: firstRate.id,
          pageCount: 1,
          copies: 1,
          paymentMethod: PaymentMethod.CASH,
          paymentStatus: 'PAID',
          price: '1.00',
          status: PrintingJobStatus.PENDING,
          dueDate: null,
        }),
      ),
    ).rejects.toMatchObject({ driverError: { code: '23503' } });

    await printingService.collectPayment(
      secondJob.id,
      { paymentMethod: PaymentMethod.CASH },
      actor,
      contexts[1],
    );
    const refundedJob = await printingService.refund(
      firstJob.id,
      { reason: 'Retour client' },
      actor,
      contexts[0],
    );
    expect(refundedJob.status).toBe(PrintingJobStatus.REFUNDED);
    const savedPrintingRefund = await dataSource
      .getRepository(PrintingRefund)
      .findOneByOrFail({
        printingJobId: firstJob.id,
        companyId: firstCompany.id,
      });
    printingRefundIds.push(savedPrintingRefund.id);

    await expect(
      dataSource.getRepository(CashMovement).save(
        dataSource.getRepository(CashMovement).create({
          companyId: firstCompany.id,
          sessionId: firstSession.id,
          type: 'PRINTING',
          direction: 'IN',
          amount: '1.00',
          reference: 'cross-company printing job',
          reason: null,
          createdById: user.id,
          createdByMembershipId: firstMembership.id,
          sourcePrintingJobId: secondJob.id,
        }),
      ),
    ).rejects.toMatchObject({ driverError: { code: '23514' } });

    expect(
      (await cashService.findMovementHistory(firstCompany.id))
        .filter((movement) => movement.type === 'PRINTING')
        .map((movement) => movement.sessionId),
    ).toEqual([firstSession.id]);
    expect(
      (await cashService.findMovementHistory(secondCompany.id))
        .filter((movement) => movement.type === 'PRINTING')
        .map((movement) => movement.sessionId),
    ).toEqual([secondSession.id]);
    const printingCashLinks: Array<{
      company_id: string;
      source_printing_job_id: string;
    }> = await dataSource.query(
      `SELECT company_id, source_printing_job_id
       FROM cash_movements
       WHERE source_printing_job_id = ANY($1::uuid[])`,
      [[firstJob.id, secondJob.id]],
    );
    expect(
      printingCashLinks.filter(
        (movement) => movement.source_printing_job_id === firstJob.id,
      ),
    ).toHaveLength(2);
    expect(
      printingCashLinks.filter(
        (movement) => movement.source_printing_job_id === secondJob.id,
      ),
    ).toHaveLength(1);
    expect(
      printingCashLinks.every(
        (movement) =>
          movement.company_id ===
          (movement.source_printing_job_id === firstJob.id
            ? firstCompany.id
            : secondCompany.id),
      ),
    ).toBe(true);

    await printingService.updateStatus(
      secondJob.id,
      { status: PrintingJobStatus.IN_PROGRESS },
      actor,
      contexts[1],
    );
    await printingService.updateStatus(
      secondJob.id,
      { status: PrintingJobStatus.COMPLETED },
      actor,
      contexts[1],
    );
    const [companySummary, otherCompanySummary, companySummaryAll] =
      await Promise.all([
        dashboardService.getSummary(
          actor,
          reportDay,
          reportDay,
          undefined,
          'PRINTING',
          contexts[1],
        ),
        dashboardService.getSummary(
          actor,
          reportDay,
          reportDay,
          undefined,
          'PRINTING',
          contexts[0],
        ),
        dashboardService.getSummary(
          actor,
          reportDay,
          reportDay,
          undefined,
          undefined,
          contexts[1],
        ),
      ]);
    expect(companySummary.sales.count).toBe(0);
    expect(companySummary.printing).toEqual({
      count: 1,
      revenue: '6.00',
      openCount: 0,
    });
    expect(companySummary.recentOperations.map((operation) => operation.type))
      .toEqual(['Prestation']);
    expect(otherCompanySummary.printing).toEqual({
      count: 0,
      revenue: '0.00',
      openCount: 0,
    });
    expect(companySummaryAll.sales.count).toBe(1);
    expect(companySummaryAll.printing).toEqual({
      count: 1,
      revenue: '6.00',
      openCount: 0,
    });
    expect(companySummaryAll.recentOperations.map((operation) => operation.type))
      .toEqual(expect.arrayContaining(['Vente', 'Prestation']));
    const managerSummary = await dashboardService.getSummary(
      { ...actor, role: UserRole.MANAGER },
      reportDay,
      reportDay,
      undefined,
      'PRINTING',
      {
        ...contexts[1],
        role: MembershipRole.MANAGER,
        permissions: companyPermissions(MembershipRole.MANAGER),
      },
    );
    expect(managerSummary.printing).toEqual({
      count: 1,
      revenue: null,
      openCount: 0,
    });
    expect(managerSummary.revenueByDay.every((row) => row.amount === null))
      .toBe(true);
    expect(managerSummary.recentOperations[0].amount).toBeNull();
    const legacyCurrent = await cashService.current();
    expect(sessionIds).not.toContain(legacyCurrent.session?.id);
    expect(
      (await cashService.findMovementHistory()).some((movement) =>
        sessionIds.includes(movement.sessionId),
      ),
    ).toBe(false);
    expect(
      (await cashService.findRecentSessions()).some((session) =>
        sessionIds.includes(session.id),
      ),
    ).toBe(false);
    await expect(
      cashService.report(reportDay, reportDay),
    ).resolves.toEqual(legacyReportBefore);
  });
});
