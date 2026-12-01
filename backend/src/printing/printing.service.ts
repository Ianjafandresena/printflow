import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, QueryFailedError, Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CashService } from '../cash/cash.service.js';
import { calculateLineTotal } from '../common/utils/money.js';
import { createReference } from '../common/utils/references.js';
import { PaymentMethod } from '../sales/sale-status.enum.js';
import { CollectPrintingPaymentDto } from './dto/collect-printing-payment.dto.js';
import { RefundPrintingJobDto } from './dto/refund-printing-job.dto.js';
import { CreatePrintingJobDto } from './dto/create-printing-job.dto.js';
import { UpdatePrintingJobDto } from './dto/update-printing-job.dto.js';
import { PrintingJobStatus } from './printing-status.enum.js';
import { PrintingJob } from './entities/printing-job.entity.js';
import { PrintingRate } from './entities/printing-rate.entity.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { hasPermission } from '../rbac/legacy-permissions.js';
import { PrintingRefund } from './entities/printing-refund.entity.js';

const transitions: Record<PrintingJobStatus, PrintingJobStatus[]> = {
  [PrintingJobStatus.PENDING]: [
    PrintingJobStatus.IN_PROGRESS,
    PrintingJobStatus.CANCELLED,
  ],
  [PrintingJobStatus.IN_PROGRESS]: [
    PrintingJobStatus.COMPLETED,
    PrintingJobStatus.CANCELLED,
  ],
  [PrintingJobStatus.COMPLETED]: [PrintingJobStatus.DELIVERED],
  [PrintingJobStatus.DELIVERED]: [],
  [PrintingJobStatus.CANCELLED]: [],
  [PrintingJobStatus.REFUNDED]: [],
};

@Injectable()
export class PrintingService {
  constructor(
    @InjectRepository(PrintingJob)
    private readonly jobs: Repository<PrintingJob>,
    private readonly dataSource: DataSource,
    private readonly cash: CashService,
  ) {}

  async findAll(
    actor: AuthenticatedUser,
    company?: CompanyRequestContext,
  ): Promise<PrintingJob[]> {
    const query = this.jobs
      .createQueryBuilder('job')
      .leftJoinAndSelect('job.employee', 'employee')
      .leftJoinAndSelect('job.rate', 'rate')
      .orderBy('job.createdAt', 'DESC')
      .take(100);
    query.andWhere(
      company
        ? 'job.companyId = :companyId'
        : 'job.companyId IS NULL',
      company ? { companyId: company.companyId } : {},
    );
    if (!hasPermission(actor.role, company, PermissionCode.printingJobsReadAll)) {
      query.andWhere('job.employeeId = :employeeId', {
        employeeId: actor.id,
      });
    }
    return query.getMany();
  }

  async create(
    input: CreatePrintingJobDto,
    actor: AuthenticatedUser,
    company?: CompanyRequestContext,
  ): Promise<PrintingJob> {
    if (
      input.dueDate &&
      input.dueDate < new Date().toISOString().slice(0, 10)
    ) {
      throw new BadRequestException('La date prévue ne peut pas être passée.');
    }
    try {
      return await this.dataSource.transaction(async (manager) => {
        const jobRepository = manager.getRepository(PrintingJob);
        const existing = await jobRepository.findOne({
          where: {
            idempotencyKey: input.idempotencyKey,
            companyId: company?.companyId ?? IsNull(),
          },
          relations: { employee: true, rate: true },
        });
        if (existing) {
          if (existing.employeeId !== actor.id) {
            throw new ConflictException(
              'Cette clé de transaction a déjà été utilisée.',
            );
          }
          return existing;
        }
        const rate = await manager.getRepository(PrintingRate).findOne({
          where: {
            id: input.rateId,
            companyId: company?.companyId ?? IsNull(),
            isActive: true,
          },
          lock: { mode: 'pessimistic_read' },
        });
        if (!rate)
          throw new NotFoundException('Tarif d’impression introuvable.');
        const job = await jobRepository.save(
          jobRepository.create({
            companyId: company?.companyId ?? null,
            idempotencyKey: input.idempotencyKey,
            reference: createReference('IMP'),
            title: input.title || rate.serviceType,
            description: input.description || null,
            customerName: input.customerName?.trim() || null,
            employeeId: actor.id,
            employeeMembershipId: company?.membershipId ?? null,
            rateId: rate.id,
            pageCount: input.pageCount,
            copies: input.copies,
            paymentMethod: input.paymentMethod,
            paymentStatus:
              input.paymentMethod === PaymentMethod.CREDIT ? 'PENDING' : 'PAID',
            price: calculateLineTotal(
              rate.pricePerPage,
              input.pageCount * input.copies,
            ),
            status: PrintingJobStatus.PENDING,
            dueDate: input.dueDate || null,
          }),
        );
        if (input.paymentMethod === PaymentMethod.CASH) {
          await this.cash.recordCashPayment(manager, {
            type: 'PRINTING',
            amount: job.price,
            reference: job.reference,
            actorId: actor.id,
            printingJobId: job.id,
          }, company);
        }
        return await jobRepository.findOneOrFail({
          where: {
            id: job.id,
            companyId: company?.companyId ?? IsNull(),
          },
          relations: { employee: true, rate: true },
        });
      });
    } catch (error) {
      const driverError =
        error instanceof QueryFailedError
          ? (error.driverError as { code?: string; constraint?: string })
          : undefined;
      if (
        driverError?.code === '23505' &&
        [
          'printing_jobs_company_idempotency_key_unique',
          'printing_jobs_legacy_idempotency_key_unique',
        ].includes(driverError.constraint ?? '')
      ) {
        const existing = await this.jobs.findOne({
          where: {
            idempotencyKey: input.idempotencyKey,
            companyId: company?.companyId ?? IsNull(),
          },
          relations: { employee: true, rate: true },
        });
        if (!existing) throw error;
        if (existing.employeeId !== actor.id) {
          throw new ConflictException(
            'Cette clé de transaction a déjà été utilisée.',
          );
        }
        return existing;
      }
      throw error;
    }
  }

  async collectPayment(
    id: string,
    input: CollectPrintingPaymentDto,
    actor: AuthenticatedUser,
    company?: CompanyRequestContext,
  ): Promise<PrintingJob> {
    return this.dataSource.transaction(async (manager) => {
      const jobs = manager.getRepository(PrintingJob);
      const job = await jobs.findOne({
        where: { id, companyId: company?.companyId ?? IsNull() },
        lock: { mode: 'pessimistic_write' },
      });
      if (!job) throw new NotFoundException('Prestation introuvable.');
      if (
        !hasPermission(actor.role, company, PermissionCode.printingJobsReadAll) &&
        actor.id !== job.employeeId
      ) {
        throw new ForbiddenException(
          'Vous ne pouvez encaisser que vos propres prestations.',
        );
      }
      if (job.paymentStatus !== 'PENDING') {
        throw new BadRequestException('Cette prestation est déjà réglée.');
      }
      job.paymentMethod = input.paymentMethod;
      job.paymentStatus = 'PAID';
      await jobs.save(job);
      if (input.paymentMethod === PaymentMethod.CASH) {
        await this.cash.recordCashPayment(manager, {
          type: 'PRINTING',
          amount: job.price,
          reference: job.reference,
          actorId: actor.id,
          printingJobId: job.id,
        }, company);
      }
      return jobs.findOneOrFail({
        where: { id, companyId: company?.companyId ?? IsNull() },
        relations: { employee: true, rate: true },
      });
    });
  }

  async refund(
    id: string,
    input: RefundPrintingJobDto,
    actor: AuthenticatedUser,
    company?: CompanyRequestContext,
  ): Promise<PrintingJob> {
    if (!hasPermission(actor.role, company, PermissionCode.printingRefund)) {
      throw new ForbiddenException(
        'Permission insuffisante pour rembourser une prestation.',
      );
    }
    return this.dataSource.transaction(async (manager) => {
      const jobs = manager.getRepository(PrintingJob);
      const job = await jobs.findOne({
        where: { id, companyId: company?.companyId ?? IsNull() },
        lock: { mode: 'pessimistic_write' },
      });
      if (!job) throw new NotFoundException('Prestation introuvable.');
      if (
        job.paymentStatus !== 'PAID' ||
        job.status === PrintingJobStatus.REFUNDED
      ) {
        throw new BadRequestException(
          'Seule une prestation payée et non remboursée peut être remboursée.',
        );
      }
      await manager.save(
        PrintingRefund,
        manager.create(PrintingRefund, {
          companyId: company?.companyId ?? null,
          printingJobId: job.id,
          amount: job.price,
          paymentMethod: job.paymentMethod,
          reason: input.reason,
          refundedById: actor.id,
          refundedByMembershipId: company?.membershipId ?? null,
        }),
      );
      job.status = PrintingJobStatus.REFUNDED;
      await jobs.save(job);
      if (job.paymentMethod === PaymentMethod.CASH) {
        await this.cash.recordCashRefund(
          manager,
          job.price,
          job.reference,
          actor.id,
          'Remboursement de prestation',
          company,
          undefined,
          job.id,
        );
      }
      return jobs.findOneOrFail({
        where: { id, companyId: company?.companyId ?? IsNull() },
        relations: { employee: true, rate: true },
      });
    });
  }

  async updateStatus(
    id: string,
    input: UpdatePrintingJobDto,
    actor: AuthenticatedUser,
    company?: CompanyRequestContext,
  ): Promise<PrintingJob> {
    const job = await this.jobs.findOneBy({
      id,
      companyId: company?.companyId ?? IsNull(),
    });
    if (!job) throw new NotFoundException('Prestation introuvable.');
    if (
      !hasPermission(actor.role, company, PermissionCode.printingJobsReadAll) &&
      actor.id !== job.employeeId
    ) {
      throw new ForbiddenException(
        'Vous ne pouvez modifier que vos propres prestations.',
      );
    }
    if (!transitions[job.status].includes(input.status)) {
      throw new BadRequestException(
        `Transition de statut invalide : ${job.status} vers ${input.status}.`,
      );
    }
    if (
      input.status === PrintingJobStatus.CANCELLED &&
      job.paymentStatus === 'PAID'
    ) {
      throw new BadRequestException(
        'Une prestation payée doit être remboursée par un administrateur avant son annulation.',
      );
    }
    job.status = input.status;
    return this.jobs.save(job);
  }
}
