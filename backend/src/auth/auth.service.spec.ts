import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service.js';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/user-role.enum.js';
import { PasswordResetMailerService } from './password-reset-mailer.service.js';
import { createHash } from 'node:crypto';
import { DataSource } from 'typeorm';
import { Company } from '../companies/entities/company.entity.js';
import { CompanyMembership } from '../companies/entities/company-membership.entity.js';
import { Role } from '../rbac/entities/role.entity.js';

describe('AuthService', () => {
  let service: AuthService;
  let users: {
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    findOneBy: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    increment: ReturnType<typeof vi.fn>;
    createQueryBuilder: ReturnType<typeof vi.fn>;
  };
  const jwt = {
    signAsync: vi.fn().mockResolvedValue('signed-token'),
    verifyAsync: vi.fn(),
  };
  const mailer = {
    isConfigured: true,
    sendResetLink: vi.fn().mockResolvedValue(undefined),
  };
  const companyRepository = {
    create: vi.fn((data: Partial<Company>) => ({ id: 'company-1', ...data })),
    save: vi.fn(async (company: Partial<Company>) => company),
  };
  const membershipRepository = {
    create: vi.fn((data: Partial<CompanyMembership>) => ({
      id: 'membership-1',
      ...data,
    })),
    save: vi.fn(async (membership: Partial<CompanyMembership>) => membership),
  };
  const roleRepository = {
    findOneBy: vi.fn().mockResolvedValue({ id: 'owner-role-id' }),
  };
  const manager = {
    getRepository: vi.fn((entity: typeof User | typeof Company | typeof CompanyMembership | typeof Role) => {
      if (entity === User) return users;
      if (entity === Company) return companyRepository;
      if (entity === Role) return roleRepository;
      return membershipRepository;
    }),
  };
  const dataSource = {
    transaction: vi.fn(
      async (callback: (transactionManager: typeof manager) => Promise<unknown>) =>
        callback(manager),
    ),
  };

  beforeEach(async () => {
    users = {
      create: vi.fn((data: Partial<User>) => ({ id: 'user-1', ...data })),
      save: vi.fn(async (user: Partial<User>) => user),
      findOneBy: vi.fn(),
      update: vi.fn().mockResolvedValue({ affected: 1 }),
      increment: vi.fn().mockResolvedValue({ affected: 1 }),
      createQueryBuilder: vi.fn(),
    };
    companyRepository.create.mockClear();
    companyRepository.save.mockClear();
    membershipRepository.create.mockClear();
    membershipRepository.save.mockClear();
    roleRepository.findOneBy.mockClear();
    manager.getRepository.mockClear();
    dataSource.transaction.mockClear();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: users },
        { provide: JwtService, useValue: jwt },
        { provide: PasswordResetMailerService, useValue: mailer },
      { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get(AuthService);
    vi.clearAllMocks();
  });

  it('creates an active owner, company, and membership atomically', async () => {
    const response = await service.register({
      firstName: 'Mialy',
      lastName: 'Rasoanaivo',
      email: 'mialy@example.com',
      companyName: 'Mialy SARL',
      password: 'a-strong-password',
      passwordConfirmation: 'a-strong-password',
      termsAccepted: true,
    });

    const savedUser = users.save.mock.calls[0][0] as Partial<User>;
    expect(savedUser.role).toBe(UserRole.EMPLOYEE);
    expect(savedUser.isActive).toBe(true);
    expect(savedUser.isApproved).toBe(true);
    expect(savedUser.termsAcceptedAt).toBeInstanceOf(Date);
    expect(savedUser.passwordHash).not.toBe('a-strong-password');
    await expect(
      bcrypt.compare('a-strong-password', savedUser.passwordHash!),
    ).resolves.toBe(true);
    expect(companyRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Mialy SARL', memberLimit: 2 }),
    );
    expect(membershipRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        companyId: 'company-1',
        userId: 'user-1',
        role: 'OWNER',
        roleId: 'owner-role-id',
        roleScope: 'COMPANY',
        status: 'ACTIVE',
      }),
    );
    expect(dataSource.transaction).toHaveBeenCalledTimes(1);
    expect(response.message).toMatch(/Compte et entreprise créés/);
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('rejects mismatched confirmation before creating anything', async () => {
    await expect(
      service.register({
        firstName: 'Mialy',
        lastName: 'Rasoanaivo',
        email: 'mialy@example.com',
        companyName: 'Mialy SARL',
        password: 'a-strong-password',
        passwordConfirmation: 'a-different-password',
        termsAccepted: true,
      }),
    ).rejects.toThrow('Les deux mots de passe ne correspondent pas.');
    expect(dataSource.transaction).not.toHaveBeenCalled();
  });

  it('requires terms acceptance before creating an identity', async () => {
    await expect(
      service.register({
        firstName: 'Mialy',
        lastName: 'Rasoanaivo',
        email: 'mialy@example.com',
        companyName: 'Mialy SARL',
        password: 'a-strong-password',
        passwordConfirmation: 'a-strong-password',
        termsAccepted: false,
      }),
    ).rejects.toThrow('Vous devez accepter les conditions d’utilisation.');
    expect(dataSource.transaction).not.toHaveBeenCalled();
  });

  it('rejects invalid credentials without disclosing which field was incorrect', async () => {
    const queryBuilder = {
      addSelect: vi.fn(),
      where: vi.fn(),
      getOne: vi.fn().mockResolvedValue(null),
    };
    queryBuilder.addSelect.mockReturnValue(queryBuilder);
    queryBuilder.where.mockReturnValue(queryBuilder);
    users.createQueryBuilder.mockReturnValue(queryBuilder);

    await expect(
      service.login({ email: 'unknown@example.com', password: 'wrong-password' }),
    ).rejects.toThrow('Adresse e-mail ou mot de passe invalide.');
  });

  it('rejects passwords longer than bcrypt supports', async () => {
    await expect(
      service.login({
        email: 'employee@example.com',
        password: 'a'.repeat(73),
      }),
    ).rejects.toThrow('Adresse e-mail ou mot de passe invalide.');
    expect(users.createQueryBuilder).not.toHaveBeenCalled();
  });

  it('does not authenticate an account waiting for administrator approval', async () => {
    const user: User = {
      id: 'user-pending',
      email: 'pending@example.com',
      passwordHash: await bcrypt.hash('a-strong-password', 4),
      firstName: 'Mialy',
      lastName: 'Rasoanaivo',
      avatarDataUrl: null,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
      authVersion: 0,
      role: UserRole.EMPLOYEE,
      isActive: false,
      isApproved: false,
      requiresCompanyContext: false,
      termsAcceptedAt: null,
      createdAt: new Date(),
    };
    const queryBuilder = {
      addSelect: vi.fn(),
      where: vi.fn(),
      getOne: vi.fn().mockResolvedValue(user),
    };
    queryBuilder.addSelect.mockReturnValue(queryBuilder);
    queryBuilder.where.mockReturnValue(queryBuilder);
    users.createQueryBuilder.mockReturnValue(queryBuilder);

    await expect(
      service.login({ email: user.email, password: 'a-strong-password' }),
    ).rejects.toThrow('Adresse e-mail ou mot de passe invalide.');
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('authenticates an existing user and returns only public profile fields', async () => {
    const passwordHash = await bcrypt.hash('a-strong-password', 4);
    const user: User = {
      id: 'user-2',
      email: 'employee@example.com',
      passwordHash,
      firstName: 'Toky',
      lastName: 'Randrianasolo',
      avatarDataUrl: null,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
      authVersion: 0,
      role: UserRole.EMPLOYEE,
      isActive: true,
      isApproved: true,
      requiresCompanyContext: false,
      termsAcceptedAt: null,
      createdAt: new Date(),
    };
    const queryBuilder = {
      addSelect: vi.fn(),
      where: vi.fn(),
      getOne: vi.fn().mockResolvedValue(user),
    };
    queryBuilder.addSelect.mockReturnValue(queryBuilder);
    queryBuilder.where.mockReturnValue(queryBuilder);
    users.createQueryBuilder.mockReturnValue(queryBuilder);

    const session = await service.login({
      email: user.email,
      password: 'a-strong-password',
    });

    expect(session.accessToken).toBe('signed-token');
    expect(session.user.email).toBe(user.email);
    expect(session.user).not.toHaveProperty('passwordHash');
  });

  it('returns the same reset response when the requested email has no active account', async () => {
    users.findOneBy.mockResolvedValue(null);

    const response = await service.requestPasswordReset('unknown@example.com');

    expect(response.message).toMatch(/Si un compte actif correspond/);
    expect(mailer.sendResetLink).not.toHaveBeenCalled();
  });

  it('stores the hashed token before emailing a link to the active account', async () => {
    users.findOneBy.mockResolvedValue({
      id: 'admin-1',
      email: 'admin@example.com',
      isActive: true,
      isApproved: true,
    });

    await service.requestPasswordReset('admin@example.com');

    const token = mailer.sendResetLink.mock.calls[0][1] as string;
    const [, update] = users.update.mock.calls[0] as [
      string,
      Partial<User>,
    ];
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    expect(update.passwordResetTokenHash).toBe(
      createHash('sha256').update(token).digest('hex'),
    );
    expect(update.passwordResetTokenHash).not.toBe(token);
    expect(update.passwordResetExpiresAt).toBeInstanceOf(Date);
  });

  it('rejects reset tokens that are expired or already consumed', async () => {
    const selectBuilder = {
      addSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue(null),
    };
    users.createQueryBuilder.mockReturnValue(selectBuilder);

    await expect(
      service.resetPassword({
        token: 'b'.repeat(64),
        newPassword: 'new-secure-password',
      }),
    ).rejects.toThrow('Ce lien de réinitialisation est invalide ou expiré.');
    expect(users.update).not.toHaveBeenCalled();
  });

  it('revokes an unsent reset token without exposing whether the email exists', async () => {
    users.findOneBy.mockResolvedValue({
      id: 'admin-1',
      email: 'admin@example.com',
      isActive: true,
      isApproved: true,
    });
    mailer.sendResetLink.mockRejectedValueOnce(new Error('SMTP unavailable'));

    const response = await service.requestPasswordReset('admin@example.com');

    expect(response.message).toMatch(/En cas de non-réception/);
    expect(users.update).toHaveBeenCalledTimes(2);
    expect(users.update.mock.calls[1][0]).toMatchObject({
      id: 'admin-1',
      passwordResetTokenHash: expect.any(String),
    });
    expect(users.update.mock.calls[1][1]).toEqual({
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
    });
  });

  it('rejects sessions issued before the account password was reset', async () => {
    users.findOneBy.mockResolvedValue({
      id: 'admin-1',
      isActive: true,
      isApproved: true,
      authVersion: 4,
    });

    await expect(service.getProfile('admin-1', 3)).rejects.toThrow(
      'La session a été révoquée.',
    );
  });

  it('revokes sessions on logout and ignores expired cookies', async () => {
    jwt.verifyAsync.mockResolvedValueOnce({ sub: 'employee-1', ver: 2 });
    await service.logout('signed-token');
    expect(users.increment).toHaveBeenCalledWith(
      { id: 'employee-1', authVersion: 2 },
      'authVersion',
      1,
    );

    const expiredTokenError = Object.assign(new Error('expired'), {
      name: 'TokenExpiredError',
    });
    jwt.verifyAsync.mockRejectedValueOnce(expiredTokenError);
    await expect(service.logout('expired-token')).resolves.toBeUndefined();
    expect(users.increment).toHaveBeenCalledTimes(1);
  });

  it('revokes other sessions on password change while renewing the current session', async () => {
    const user: User = {
      id: 'employee-1',
      email: 'employee@example.com',
      passwordHash: await bcrypt.hash('current-password', 4),
      firstName: 'Toky',
      lastName: 'Randrianasolo',
      avatarDataUrl: null,
      passwordResetTokenHash: 'pending-token-hash',
      passwordResetExpiresAt: new Date(Date.now() + 60_000),
      authVersion: 2,
      role: UserRole.EMPLOYEE,
      isActive: true,
      isApproved: true,
      requiresCompanyContext: false,
      termsAcceptedAt: null,
      createdAt: new Date(),
    };
    const queryBuilder = {
      addSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue(user),
    };
    users.createQueryBuilder.mockReturnValue(queryBuilder);

    await expect(
      service.changePassword('employee-1', {
        currentPassword: 'current-password',
        newPassword: 'new-secure-password',
      }),
    ).resolves.toMatchObject({ accessToken: 'signed-token' });

    expect(user.authVersion).toBe(3);
    expect(user.passwordResetTokenHash).toBeNull();
    expect(user.passwordResetExpiresAt).toBeNull();
    expect(jwt.signAsync).toHaveBeenCalledWith(
      expect.objectContaining({ sub: 'employee-1', ver: 3 }),
    );
  });

  it('stores only a hash of the reset token and invalidates it after use', async () => {
    const token = 'a'.repeat(64);
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const user: User = {
      id: 'admin-1',
      email: 'admin@example.com',
      passwordHash: 'old-password-hash',
      firstName: 'Admin',
      lastName: 'Account',
      avatarDataUrl: null,
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: new Date(Date.now() + 60_000),
      authVersion: 2,
      role: UserRole.ADMIN,
      isActive: true,
      isApproved: true,
      requiresCompanyContext: false,
      termsAcceptedAt: null,
      createdAt: new Date(),
    };

    const selectBuilder = {
      addSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue(user),
    };
    const updateBuilder = {
      update: vi.fn().mockReturnThis(),
      set: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      execute: vi.fn().mockResolvedValue({ affected: 1 }),
    };
    users.createQueryBuilder
      .mockReturnValueOnce(selectBuilder)
      .mockReturnValueOnce(updateBuilder);

    await expect(
      service.resetPassword({ token, newPassword: 'new-secure-password' }),
    ).resolves.toEqual({ success: true });

    expect(selectBuilder.where).toHaveBeenCalledWith(
      'user.passwordResetTokenHash = :tokenHash',
      { tokenHash },
    );
    expect(updateBuilder.set).toHaveBeenCalledWith(
      expect.objectContaining({
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
        authVersion: 3,
      }),
    );
    expect(updateBuilder.where).toHaveBeenCalledWith(
      expect.stringContaining('"password_reset_token_hash" = :tokenHash'),
      { userId: 'admin-1', tokenHash },
    );
  });
});
