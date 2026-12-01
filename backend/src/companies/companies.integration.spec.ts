import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/user-role.enum.js';
import {
  MembershipRole,
  MembershipStatus,
  PlatformAdminStatus,
} from './company.enums.js';
import {
  CompanyAuthGuard,
  CompanyRequestContext,
} from './company-auth.guard.js';
import { CompaniesService } from './companies.service.js';
import { Company } from './entities/company.entity.js';
import { CompanyMembership } from './entities/company-membership.entity.js';
import { CompanySession } from './entities/company-session.entity.js';
import { PlatformAdminAccount } from './entities/platform-admin-account.entity.js';
import { PlatformAdminSession } from './entities/platform-admin-session.entity.js';
import { SaasTokenService } from './saas-token.service.js';
import { Product } from '../products/entities/product.entity.js';
import { ProductCategory } from '../product-categories/entities/product-category.entity.js';
import { StockMovement } from '../products/entities/stock-movement.entity.js';
import { StockBalance } from '../stock/entities/stock-balance.entity.js';
import { StockLocation } from '../stock/entities/stock-location.entity.js';
import { StockOperation } from '../stock/entities/stock-operation.entity.js';
import { StockValueSnapshot } from '../stock/entities/stock-value-snapshot.entity.js';
import { ProductsService } from '../products/products.service.js';
import { ProductCategoriesService } from '../product-categories/product-categories.service.js';
import { CompanyMembershipsService } from './company-memberships.service.js';
import { PlatformAdminGuard } from './platform-admin.guard.js';
import { PlatformAdminService } from './platform-admin.service.js';
import * as bcrypt from 'bcryptjs';
import { Permission } from '../rbac/entities/permission.entity.js';
import { Role } from '../rbac/entities/role.entity.js';
import { RolePermission } from '../rbac/entities/role-permission.entity.js';
import { RoleScope } from '../rbac/role-scope.enum.js';
import { ROLE_SEEDS } from '../rbac/role-permission.matrix.js';
import { PermissionCode } from '../rbac/permission-codes.js';

const databaseUrl = process.env.SAAS_TEST_DATABASE_URL;
const describeWithSaasDatabase = databaseUrl ? describe : describe.skip;
const companyPermissions = (role: MembershipRole) =>
  ROLE_SEEDS.find((seed) => seed.code === role)?.permissions ?? [];

describeWithSaasDatabase('CompaniesService and CompanyAuthGuard (local PostgreSQL)', () => {
  let dataSource: DataSource;
  let tokenModule: TestingModule | undefined;
  let companies: CompaniesService;
  let guard: CompanyAuthGuard;
  let tokens: SaasTokenService;
  const userIds: string[] = [];
  const companyIds: string[] = [];
  const productIds: string[] = [];
  const categoryIds: string[] = [];
  const movementIds: string[] = [];
  const platformAdminAccountIds: string[] = [];
  const identitySecret = 'isolated-local-saas-test-secret-long-enough';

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
        CompanySession,
        PlatformAdminAccount,
        PlatformAdminSession,
        Product,
        ProductCategory,
        StockMovement,
        StockBalance,
        StockLocation,
        StockOperation,
        StockValueSnapshot,
        Role,
        Permission,
        RolePermission,
      ],
      synchronize: false,
    });
    await dataSource.initialize();

    tokenModule = await Test.createTestingModule({
      providers: [
        SaasTokenService,
        {
          provide: ConfigService,
          useValue: { getOrThrow: () => identitySecret },
        },
        { provide: JwtService, useValue: new JwtService({}) },
      ],
    }).compile();
    tokens = tokenModule.get(SaasTokenService);
    companies = new CompaniesService(
      dataSource,
      dataSource.getRepository(CompanyMembership),
      dataSource.getRepository(CompanySession),
      tokens,
    );
    guard = new CompanyAuthGuard(
      dataSource.getRepository(CompanySession),
      tokens,
    );
  });

  afterAll(async () => {
    if (dataSource?.isInitialized) {
      if (movementIds.length) {
        await dataSource.getRepository(StockMovement).delete(movementIds);
      }
      if (productIds.length) {
        await dataSource.getRepository(Product).delete(productIds);
      }
      if (categoryIds.length) {
        await dataSource.getRepository(ProductCategory).delete(categoryIds);
      }
      if (companyIds.length) {
        await dataSource.getRepository(Company).delete(companyIds);
      }
      if (platformAdminAccountIds.length) {
        await dataSource
          .getRepository(PlatformAdminAccount)
          .delete(platformAdminAccountIds);
      }
      if (userIds.length) {
        await dataSource.getRepository(User).delete(userIds);
      }
      await dataSource.destroy();
    }
    await tokenModule?.close();
  });

  it('restricts selection to the signed-in user and reloads membership state on every request', async () => {
    const userRepository = dataSource.getRepository(User);
    const firstUser = await userRepository.save(
      userRepository.create({
        email: `saas-${randomUUID()}@example.test`,
        passwordHash: 'not-used-by-this-test',
        firstName: 'Test',
        lastName: 'Owner',
        role: UserRole.EMPLOYEE,
        isActive: true,
        isApproved: true,
      }),
    );
    const secondUser = await userRepository.save(
      userRepository.create({
        email: `saas-${randomUUID()}@example.test`,
        passwordHash: 'not-used-by-this-test',
        firstName: 'Other',
        lastName: 'Owner',
        role: UserRole.EMPLOYEE,
        isActive: true,
        isApproved: true,
      }),
    );
    userIds.push(firstUser.id, secondUser.id);

    const firstCompany = await companies.createCompany(firstUser.id, 'First company');
    const secondCompany = await companies.createCompany(firstUser.id, 'Second company');
    const otherCompany = await companies.createCompany(secondUser.id, 'Other company');
    companyIds.push(firstCompany.id, secondCompany.id, otherCompany.id);

    const firstMemberships = await companies.listMemberships(firstUser.id);
    const secondUsersMemberships = await companies.listMemberships(secondUser.id);
    expect(firstMemberships).toHaveLength(2);
    expect(secondUsersMemberships).toHaveLength(1);
    expect(firstMemberships.every((membership) => membership.role === MembershipRole.OWNER))
      .toBe(true);

    const membershipRepository = dataSource.getRepository(CompanyMembership);
    const ownerRole = await dataSource.getRepository(Role).findOneByOrFail({
      code: MembershipRole.OWNER,
      scope: RoleScope.COMPANY,
    });
    const managerRole = await dataSource.getRepository(Role).findOneByOrFail({
      code: MembershipRole.MANAGER,
      scope: RoleScope.COMPANY,
    });
    await membershipRepository.save([
      membershipRepository.create({
        companyId: firstMemberships[0].companyId,
        userId: secondUser.id,
        role: MembershipRole.OWNER,
        roleId: ownerRole.id,
        roleScope: RoleScope.COMPANY,
        status: MembershipStatus.ACTIVE,
      }),
      membershipRepository.create({
        companyId: firstMemberships[1].companyId,
        userId: secondUser.id,
        role: MembershipRole.OWNER,
        roleId: ownerRole.id,
        roleScope: RoleScope.COMPANY,
        status: MembershipStatus.ACTIVE,
      }),
    ]);
    await membershipRepository.update(
      { id: firstMemberships[1].id },
      {
        role: MembershipRole.MANAGER,
        roleId: managerRole.id,
        roleScope: RoleScope.COMPANY,
      },
    );

    await expect(
      companies.selectCompany(firstUser.id, secondUsersMemberships[0].id),
    ).rejects.toThrow('Appartenance active introuvable.');

    const selectedSecondCompany = await companies.selectCompany(
      firstUser.id,
      firstMemberships[1].id,
    );
    expect(selectedSecondCompany.company.id).toBe(firstMemberships[1].companyId);
    expect(selectedSecondCompany.membership.role).toBe(MembershipRole.MANAGER);
    const selected = await companies.selectCompany(
      firstUser.id,
      firstMemberships[0].id,
    );
    const request: {
      cookies: Record<string, string>;
      company?: CompanyRequestContext;
    } = {
      cookies: { company_token: selected.accessToken },
    };
    const context = {
      switchToHttp: () => ({ getRequest: () => request }),
    } as ExecutionContext;

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.company).toMatchObject({
      companyId: firstMemberships[0].companyId,
      role: MembershipRole.OWNER,
    });

    await membershipRepository.update(
      { id: firstMemberships[0].id },
      {
        role: MembershipRole.MANAGER,
        roleId: managerRole.id,
        roleScope: RoleScope.COMPANY,
      },
    );
    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.company).toMatchObject({ role: MembershipRole.MANAGER });
    expect(request.company?.permissions).not.toContain(
      PermissionCode.memberAssignCompanyAdmin,
    );

    const salesReadAll = await dataSource.getRepository(Permission).findOneByOrFail({
      code: PermissionCode.salesReadAll,
      scope: RoleScope.COMPANY,
    });
    const rolePermissions = dataSource.getRepository(RolePermission);
    await rolePermissions.delete({
      roleId: managerRole.id,
      permissionId: salesReadAll.id,
    });
    try {
      await expect(guard.canActivate(context)).resolves.toBe(true);
      expect(request.company?.permissions).not.toContain(
        PermissionCode.salesReadAll,
      );
    } finally {
      await rolePermissions.save(
        rolePermissions.create({
          roleId: managerRole.id,
          permissionId: salesReadAll.id,
          scope: RoleScope.COMPANY,
        }),
      );
    }
    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.company?.permissions).toContain(PermissionCode.salesReadAll);

    await membershipRepository.update(
      { id: firstMemberships[0].id },
      { status: MembershipStatus.SUSPENDED },
    );
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    await membershipRepository.update(
      { id: firstMemberships[0].id },
      { status: MembershipStatus.ACTIVE },
    );
    await expect(guard.canActivate(context)).resolves.toBe(true);
    await membershipRepository.update(
      { id: firstMemberships[0].id },
      { status: MembershipStatus.REVOKED },
    );
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    await membershipRepository.update(
      { id: firstMemberships[0].id },
      { status: MembershipStatus.ACTIVE },
    );
    await companies.revokeCompanySession(request.company!.sessionId);
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    const categoryRepository = dataSource.getRepository(ProductCategory);
    const firstCategory = await categoryRepository.save(
      categoryRepository.create({
        companyId: firstCompany.id,
        name: `Category-${randomUUID()}`,
      }),
    );
    categoryIds.push(firstCategory.id);
    const otherCategory = await categoryRepository.save(
      categoryRepository.create({
        companyId: otherCompany.id,
        name: `Category-${randomUUID()}`,
      }),
    );
    categoryIds.push(otherCategory.id);

    const productRepository = dataSource.getRepository(Product);
    const productInput = {
      sku: `SHARED-${randomUUID()}`,
      name: 'Shared SKU',
      unitCode: 'PCE',
      packageName: null,
      packageQuantity: null,
      packagePrice: null,
      description: null,
      imageDataUrl: null,
      unitPrice: '10.00',
      averageCost: null,
      stockQuantity: 0,
      minimumStock: 0,
      maximumStock: null,
      isActive: true,
    };
    const firstProduct = await productRepository.save(
      productRepository.create({
        ...productInput,
        companyId: firstCompany.id,
        category: firstCategory.name,
      }),
    );
    productIds.push(firstProduct.id);
    const otherProduct = await productRepository.save(
      productRepository.create({
        ...productInput,
        companyId: otherCompany.id,
        category: otherCategory.name,
      }),
    );
    productIds.push(otherProduct.id);
    expect(firstProduct.sku).toBe(otherProduct.sku);

    const scopedProducts = new ProductsService(
      productRepository,
      categoryRepository,
      dataSource,
    );
    const productActor = {
      id: firstUser.id,
      email: firstUser.email,
      firstName: firstUser.firstName,
      lastName: firstUser.lastName,
      role: UserRole.ADMIN,
    };
    const productCompanyContext: CompanyRequestContext = {
      companyId: firstCompany.id,
      companyName: firstCompany.name,
      membershipId: firstMemberships[0].id,
      sessionId: randomUUID(),
      userId: firstUser.id,
      role: MembershipRole.OWNER,
      permissions: companyPermissions(MembershipRole.OWNER),
    };
    await expect(
      scopedProducts.findAll(
        {
          id: firstUser.id,
          email: firstUser.email,
          firstName: firstUser.firstName,
          lastName: firstUser.lastName,
          role: UserRole.EMPLOYEE,
        },
        false,
        firstCompany.id,
      ),
    ).resolves.toHaveLength(1);
    await expect(
      scopedProducts.update(
        otherProduct.id,
        { name: 'Attempted cross-company update' },
        productActor,
        productCompanyContext,
      ),
    ).rejects.toThrow('Produit introuvable.');
    const scopedCategories = new ProductCategoriesService(categoryRepository);
    await expect(scopedCategories.findAll(firstCompany.id)).resolves.toHaveLength(
      1,
    );
    await expect(
      scopedCategories.update(
        otherCategory.id,
        { name: 'Attempted cross-company rename' },
        firstCompany.id,
      ),
    ).rejects.toThrow('Catégorie introuvable.');
    await expect(
      productRepository.save(
        productRepository.create({
          ...productInput,
          sku: `CROSS-${randomUUID()}`,
          companyId: firstCompany.id,
          category: otherCategory.name,
        }),
      ),
    ).rejects.toMatchObject({ driverError: { code: '23503' } });

    const movementRepository = dataSource.getRepository(StockMovement);
    const validMembershipId = firstMemberships[0].id;
    const otherMembershipId = secondUsersMemberships[0].id;
    const movementInput = {
      companyId: firstCompany.id,
      productId: firstProduct.id,
      type: 'ADJUSTMENT',
      quantityChange: 1,
      stockBefore: 0,
      stockAfter: 1,
      unitCost: null,
      reference: null,
      reason: 'Isolation check',
      createdById: firstUser.id,
      createdByMembershipId: validMembershipId,
    };
    const savedMovement = await movementRepository.save(
      movementRepository.create(movementInput),
    );
    movementIds.push(savedMovement.id);
    const otherSavedMovement = await movementRepository.save(
      movementRepository.create({
        ...movementInput,
        companyId: otherCompany.id,
        productId: otherProduct.id,
        createdById: secondUser.id,
        createdByMembershipId: otherMembershipId,
      }),
    );
    movementIds.push(otherSavedMovement.id);
    await expect(
      scopedProducts.findStockMovements(undefined, firstCompany.id),
    ).resolves.toHaveLength(1);

    await expect(
      movementRepository.save(
        movementRepository.create({
          ...movementInput,
          productId: otherProduct.id,
        }),
      ),
    ).rejects.toMatchObject({ driverError: { code: '23503' } });
    await expect(
      movementRepository.save(
        movementRepository.create({
          ...movementInput,
          createdById: secondUser.id,
          createdByMembershipId: otherMembershipId,
        }),
      ),
    ).rejects.toMatchObject({ driverError: { code: '23503' } });
  });

  it('keeps global identities reusable and enforces the company quota transactionally', async () => {
    const userRepository = dataSource.getRepository(User);
    const ownerA = await userRepository.save(
      userRepository.create({
        email: `quota-owner-a-${randomUUID()}@example.test`,
        passwordHash: 'not-used-by-this-test',
        firstName: 'Owner',
        lastName: 'A',
        role: UserRole.EMPLOYEE,
        isActive: true,
        isApproved: true,
      }),
    );
    const ownerB = await userRepository.save(
      userRepository.create({
        email: `quota-owner-b-${randomUUID()}@example.test`,
        passwordHash: 'not-used-by-this-test',
        firstName: 'Owner',
        lastName: 'B',
        role: UserRole.EMPLOYEE,
        isActive: true,
        isApproved: true,
      }),
    );
    userIds.push(ownerA.id, ownerB.id);

    const companyA = await companies.createCompany(ownerA.id, 'Quota company A');
    const companyB = await companies.createCompany(ownerB.id, 'Quota company B');
    companyIds.push(companyA.id, companyB.id);

    const memberships = dataSource.getRepository(CompanyMembership);
    const membershipService = new CompanyMembershipsService(
      dataSource,
      memberships,
    );
    const ownerMembershipA = (await companies.listMemberships(ownerA.id))[0];
    const ownerMembershipB = (await companies.listMemberships(ownerB.id))[0];
    const contextA: CompanyRequestContext = {
      companyId: companyA.id,
      companyName: companyA.name,
      membershipId: ownerMembershipA.id,
      sessionId: randomUUID(),
      userId: ownerA.id,
      role: MembershipRole.OWNER,
      permissions: companyPermissions(MembershipRole.OWNER),
    };
    const contextB: CompanyRequestContext = {
      companyId: companyB.id,
      companyName: companyB.name,
      membershipId: ownerMembershipB.id,
      sessionId: randomUUID(),
      userId: ownerB.id,
      role: MembershipRole.OWNER,
      permissions: companyPermissions(MembershipRole.OWNER),
    };

    const sharedEmail = `shared-${randomUUID()}@example.test`;
    const firstMembership = await membershipService.create(contextA, {
      firstName: 'Shared',
      lastName: 'Identity',
      email: sharedEmail,
      password: 'a-strong-password',
      role: MembershipRole.EMPLOYEE,
    });
    const secondMembership = await membershipService.create(contextB, {
      firstName: 'Ignored',
      lastName: 'Profile',
      email: sharedEmail,
      role: MembershipRole.MANAGER,
    });
    expect(secondMembership.member.userId).toBe(firstMembership.member.userId);

    const secondEmployee = await membershipService.create(contextA, {
      firstName: 'Second',
      lastName: 'Employee',
      email: `quota-employee-${randomUUID()}@example.test`,
      password: 'a-strong-password',
      role: MembershipRole.EMPLOYEE,
    });
    userIds.push(firstMembership.member.userId, secondEmployee.member.userId);
    await expect(
      membershipService.create(contextA, {
        firstName: 'Third',
        lastName: 'Employee',
        email: `quota-employee-${randomUUID()}@example.test`,
        password: 'a-strong-password',
        role: MembershipRole.EMPLOYEE,
      }),
    ).rejects.toThrow('Quota atteint (2/2 comptes).');

    await membershipService.update(contextA, firstMembership.member.id, {
      status: MembershipStatus.SUSPENDED,
    });
    expect((await membershipService.list(contextA)).quota.used).toBe(2);
    await membershipService.update(contextA, firstMembership.member.id, {
      status: MembershipStatus.PENDING,
    });
    expect((await membershipService.list(contextA)).quota.used).toBe(2);
    await membershipService.update(contextA, secondEmployee.member.id, {
      status: MembershipStatus.REVOKED,
    });
    expect((await membershipService.list(contextA)).quota).toMatchObject({
      limit: 2,
      used: 1,
      available: 1,
    });
    await membershipService.update(contextA, secondEmployee.member.id, {
      status: MembershipStatus.ACTIVE,
    });
    expect((await membershipService.list(contextA)).quota.used).toBe(2);
    await membershipService.update(contextA, secondEmployee.member.id, {
      status: MembershipStatus.REVOKED,
    });

    const concurrentCompany = await companies.createCompany(
      ownerA.id,
      'Concurrent quota company',
    );
    companyIds.push(concurrentCompany.id);
    await dataSource
      .getRepository(Company)
      .update({ id: concurrentCompany.id }, { memberLimit: 1 });
    const concurrentMembership = (await companies.listMemberships(ownerA.id))
      .find((membership) => membership.companyId === concurrentCompany.id)!;
    const concurrentContext: CompanyRequestContext = {
      ...contextA,
      companyId: concurrentCompany.id,
      companyName: concurrentCompany.name,
      membershipId: concurrentMembership.id,
    };
    const attempts = await Promise.allSettled([
      membershipService.create(concurrentContext, {
        firstName: 'Concurrent',
        lastName: 'One',
        email: `concurrent-one-${randomUUID()}@example.test`,
        password: 'a-strong-password',
        role: MembershipRole.EMPLOYEE,
      }),
      membershipService.create(concurrentContext, {
        firstName: 'Concurrent',
        lastName: 'Two',
        email: `concurrent-two-${randomUUID()}@example.test`,
        password: 'a-strong-password',
        role: MembershipRole.EMPLOYEE,
      }),
    ]);
    expect(attempts.filter((attempt) => attempt.status === 'fulfilled')).toHaveLength(1);
    expect(attempts.filter((attempt) => attempt.status === 'rejected')).toHaveLength(1);
    for (const attempt of attempts) {
      if (attempt.status === 'fulfilled') {
        userIds.push(attempt.value.member.userId);
      }
    }
    expect((await membershipService.list(concurrentContext)).quota.used).toBe(1);

    const storedUser = await userRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.id = :userId', { userId: firstMembership.member.userId })
      .getOneOrFail();
    expect(storedUser.firstName).toBe('Shared');
    expect(storedUser.lastName).toBe('Identity');
    expect(storedUser.requiresCompanyContext).toBe(true);
  });

  it('stores the logo on its company and allows the owner to remove it', async () => {
    const user = await dataSource.getRepository(User).save(
      dataSource.getRepository(User).create({
        email: `company-logo-${randomUUID()}@example.test`,
        passwordHash: 'not-used-by-this-test',
        firstName: 'Logo',
        lastName: 'Owner',
        role: UserRole.EMPLOYEE,
        isActive: true,
        isApproved: true,
      }),
    );
    userIds.push(user.id);
    const createdCompany = await companies.createCompany(user.id, 'Logo company');
    companyIds.push(createdCompany.id);
    const membership = (await companies.listMemberships(user.id)).find(
      (item) => item.companyId === createdCompany.id,
    )!;
    const context: CompanyRequestContext = {
      companyId: createdCompany.id,
      companyName: createdCompany.name,
      membershipId: membership.id,
      sessionId: randomUUID(),
      userId: user.id,
      role: MembershipRole.OWNER,
      permissions: companyPermissions(MembershipRole.OWNER),
    };
    const logoDataUrl = `data:image/png;base64,${Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]).toString('base64')}`;

    await expect(
      companies.updateCompanyLogo(context, { logoDataUrl }),
    ).resolves.toEqual({ logoDataUrl });
    await expect(companies.getCurrentCompany(context)).resolves.toMatchObject({
      company: { logoDataUrl },
    });
    await expect(
      companies.removeCompanyLogo(context),
    ).resolves.toEqual({ logoDataUrl: null });
    await expect(companies.getCurrentCompany(context)).resolves.toMatchObject({
      company: { logoDataUrl: null },
    });
  });

  it('keeps platform sessions separate and permits explicit quota administration', async () => {
    const userRepository = dataSource.getRepository(User);
    const user = await userRepository.save(
      userRepository.create({
        email: `platform-${randomUUID()}@example.test`,
        passwordHash: await bcrypt.hash('platform-password', 4),
        firstName: 'Platform',
        lastName: 'Admin',
        role: UserRole.EMPLOYEE,
        isActive: true,
        isApproved: true,
      }),
    );
    userIds.push(user.id);

    const platformAccounts = dataSource.getRepository(PlatformAdminAccount);
    const platformSessions = dataSource.getRepository(PlatformAdminSession);
    const platform = new PlatformAdminService(
      dataSource,
      platformAccounts,
      platformSessions,
      tokens,
    );
    await expect(
      platform.login({ email: user.email, password: 'platform-password' }),
    ).rejects.toThrow('Adresse e-mail ou mot de passe invalide.');

    const account = await platformAccounts.save(
      platformAccounts.create({
        userId: user.id,
        status: PlatformAdminStatus.ACTIVE,
        roleId: (
          await dataSource.getRepository(Role).findOneByOrFail({
            code: 'SUPER_ADMIN',
            scope: RoleScope.PLATFORM,
          })
        ).id,
        roleScope: RoleScope.PLATFORM,
      }),
    );
    platformAdminAccountIds.push(account.id);
    const session = await platform.login({
      email: user.email,
      password: 'platform-password',
    });

    const platformGuard = new PlatformAdminGuard(platformSessions, tokens);
    const platformRequest: {
      cookies: Record<string, string>;
      platformAdmin?: { userId: string; sessionId: string };
    } = { cookies: { platform_token: session.accessToken } };
    const platformExecutionContext = {
      switchToHttp: () => ({ getRequest: () => platformRequest }),
    } as ExecutionContext;
    await expect(platformGuard.canActivate(platformExecutionContext)).resolves.toBe(
      true,
    );
    expect(platformRequest.platformAdmin?.userId).toBe(user.id);

    const companyRequest: { cookies: Record<string, string> } = {
      cookies: { company_token: session.accessToken },
    };
    const companyExecutionContext = {
      switchToHttp: () => ({ getRequest: () => companyRequest }),
    } as ExecutionContext;
    await expect(guard.canActivate(companyExecutionContext)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    const companyToken = await tokens.signCompanySession(user.id, randomUUID());
    const wrongPlatformRequest: { cookies: Record<string, string> } = {
      cookies: { platform_token: companyToken },
    };
    const wrongPlatformContext = {
      switchToHttp: () => ({ getRequest: () => wrongPlatformRequest }),
    } as ExecutionContext;
    await expect(
      platformGuard.canActivate(wrongPlatformContext),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    const company = await companies.createCompany(user.id, 'Platform quota target');
    companyIds.push(company.id);
    const ownerMembership = (await companies.listMemberships(user.id)).find(
      (membership) => membership.companyId === company.id,
    )!;
    const companyContext: CompanyRequestContext = {
      companyId: company.id,
      companyName: company.name,
      membershipId: ownerMembership.id,
      sessionId: randomUUID(),
      userId: user.id,
      role: MembershipRole.OWNER,
      permissions: companyPermissions(MembershipRole.OWNER),
    };
    const memberService = new CompanyMembershipsService(
      dataSource,
      dataSource.getRepository(CompanyMembership),
    );
    const firstMember = await memberService.create(companyContext, {
      firstName: 'First',
      lastName: 'Member',
      email: `platform-member-a-${randomUUID()}@example.test`,
      password: 'a-strong-password',
      role: MembershipRole.EMPLOYEE,
    });
    const secondMember = await memberService.create(companyContext, {
      firstName: 'Second',
      lastName: 'Member',
      email: `platform-member-b-${randomUUID()}@example.test`,
      password: 'a-strong-password',
      role: MembershipRole.EMPLOYEE,
    });
    userIds.push(firstMember.member.userId, secondMember.member.userId);
    const changedLimit = await platform.updateCompanyQuota(company.id, {
      memberLimit: 3,
    });
    expect(changedLimit).toMatchObject({
      memberLimit: 3,
      membersUsed: 2,
      membersAvailable: 1,
    });
    const listedCompany = (await platform.listCompanies()).find(
      (item) => item.id === company.id,
    );
    expect(listedCompany).toMatchObject({
      memberLimit: 3,
      membersUsed: 2,
      membersAvailable: 1,
    });
    await expect(
      platform.updateCompanyQuota(company.id, { memberLimit: 1 }),
    ).rejects.toThrow('La limite ne peut pas être inférieure aux 2 places utilisées.');
    await platform.logout(platformRequest.platformAdmin!.sessionId);
  });
});
