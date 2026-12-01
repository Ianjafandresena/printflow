import { BadRequestException } from '@nestjs/common';
import type { DataSource, EntityManager, Repository } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { UserRole } from '../users/user-role.enum.js';
import { PurchaseOrder } from './entities/purchase-order.entity.js';
import { SupplierInvoice } from './entities/supplier-invoice.entity.js';
import { SupplierPayment } from './entities/supplier-payment.entity.js';
import { ProcurementService } from './procurement.service.js';
import { PurchaseOrderStatus } from './purchase-order-status.enum.js';
import { SupplierInvoiceStatus } from './supplier-invoice-status.enum.js';

describe('ProcurementService supplier payments', () => {
  const invoice = {
    id: 'invoice-id',
    invoiceNumber: 'FAC-001',
    total: '100.00',
    status: SupplierInvoiceStatus.VALIDATED,
  };
  const actor: AuthenticatedUser = {
    id: 'user-id',
    email: 'manager@example.com',
    firstName: 'Manager',
    lastName: 'Test',
    role: UserRole.MANAGER,
  };
  let paymentRepository: {
    findBy: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
  };
  let service: ProcurementService;

  beforeEach(() => {
    paymentRepository = {
      findBy: vi.fn().mockResolvedValue([{ amount: '75.00' }]),
      create: vi.fn((value: unknown) => value),
      save: vi.fn(async (value: unknown) => value),
    };
    const invoiceRepository = {
      findOne: vi.fn().mockResolvedValue(invoice),
    };
    const repositories = new Map<unknown, object>([
      [SupplierInvoice, invoiceRepository],
      [SupplierPayment, paymentRepository],
    ]);
    const manager = {
      getRepository: vi.fn((entity: unknown) => repositories.get(entity)),
    } as unknown as EntityManager;
    const dataSource = {
      transaction: vi.fn(
        async <T>(work: (entityManager: EntityManager) => Promise<T>) =>
          work(manager),
      ),
    } as unknown as DataSource;
    service = new ProcurementService(
      {} as Repository<PurchaseOrder>,
      dataSource,
    );
  });

  it('rejects a payment that exceeds the remaining invoice balance', async () => {
    await expect(
      service.createPayment(
        invoice.id,
        { amount: 25.01, paymentMethod: 'BANK_TRANSFER' },
        actor,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(paymentRepository.save).not.toHaveBeenCalled();
  });

  it('accepts a payment equal to the remaining balance', async () => {
    await service.createPayment(
      invoice.id,
      { amount: 25, paymentMethod: 'BANK_TRANSFER' },
      actor,
    );
    expect(paymentRepository.save).toHaveBeenCalledOnce();
  });
});

describe('ProcurementService draft orders', () => {
  it('does not allow editing an order after it leaves draft status', async () => {
    const orderRepository = {
      findOne: vi.fn().mockResolvedValue({
        id: 'order-id',
        status: PurchaseOrderStatus.SENT,
      }),
    };
    const getRepository = vi.fn(() => orderRepository);
    const manager = {
      getRepository,
    } as unknown as EntityManager;
    const dataSource = {
      transaction: vi.fn(
        async <T>(work: (entityManager: EntityManager) => Promise<T>) =>
          work(manager),
      ),
    } as unknown as DataSource;
    const service = new ProcurementService(
      {} as Repository<PurchaseOrder>,
      dataSource,
    );

    await expect(
      service.updateDraft(
        'order-id',
        { items: [] },
        {
          id: 'admin-id',
          email: 'admin@example.com',
          firstName: 'Admin',
          lastName: 'Test',
          role: UserRole.ADMIN,
        },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(orderRepository.findOne).toHaveBeenCalledOnce();
    expect(getRepository).toHaveBeenCalledOnce();
  });
});
