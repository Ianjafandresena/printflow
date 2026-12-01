import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UsersService } from './users.service.js';
import { User } from './entities/user.entity.js';
import { UserRole } from './user-role.enum.js';

describe('UsersService', () => {
  let service: UsersService;
  let users: {
    findOneBy: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    countBy: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    users = {
      findOneBy: vi.fn(),
      save: vi.fn(async (user: Partial<User>) => user),
      countBy: vi.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: users },
      ],
    }).compile();
    service = module.get(UsersService);
  });

  it('rejects invalid profile photo data before creating an account', async () => {
    await expect(
      service.create(
        {
          firstName: 'New',
          lastName: 'Employee',
          email: 'employee@example.com',
          password: 'valid-temporary-password',
          avatarDataUrl: 'data:image/jpeg;base64,AAAA',
        },
        {
          id: 'admin',
          email: 'admin@example.com',
          firstName: 'Admin',
          lastName: 'Account',
          role: UserRole.ADMIN,
        },
      ),
    ).rejects.toThrow('La photo de profil est invalide ou trop volumineuse.');
  });

  it('only lets an administrator approve a pending account', async () => {
    users.findOneBy.mockResolvedValue({
      id: 'pending-user',
      role: UserRole.EMPLOYEE,
      isActive: false,
      isApproved: false,
    });

    await expect(
      service.update(
        'pending-user',
        { isActive: true },
        {
          id: 'manager',
          email: 'manager@example.com',
          firstName: 'Manager',
          lastName: 'Account',
          role: UserRole.MANAGER,
        },
      ),
    ).rejects.toThrow('Seul un administrateur peut valider un nouveau compte.');
    expect(users.save).not.toHaveBeenCalled();
  });

  it('approves and activates a pending account when an administrator enables it', async () => {
    const pendingUser = {
      id: 'pending-user',
      role: UserRole.EMPLOYEE,
      isActive: false,
      isApproved: false,
    };
    users.findOneBy.mockResolvedValue(pendingUser);

    const result = await service.update(
      'pending-user',
      { role: UserRole.MANAGER, isActive: true },
      {
        id: 'admin',
        email: 'admin@example.com',
        firstName: 'Admin',
        lastName: 'Account',
        role: UserRole.ADMIN,
      },
    );

    expect(result).toMatchObject({
      role: UserRole.MANAGER,
      isActive: true,
      isApproved: true,
    });
  });
});
