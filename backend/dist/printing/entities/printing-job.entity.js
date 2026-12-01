var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { PrintingRate } from './printing-rate.entity.js';
import { PaymentMethod } from '../../sales/sale-status.enum.js';
import { PrintingJobStatus } from '../printing-status.enum.js';
let PrintingJob = class PrintingJob {
    id;
    companyId;
    reference;
    title;
    description;
    customerName;
    employeeId;
    employeeMembershipId;
    idempotencyKey;
    employee;
    rateId;
    rate;
    pageCount;
    copies;
    paymentMethod;
    paymentStatus;
    price;
    status;
    dueDate;
    createdAt;
    updatedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], PrintingJob.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], PrintingJob.prototype, "companyId", void 0);
__decorate([
    Column({ type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], PrintingJob.prototype, "reference", void 0);
__decorate([
    Column({ type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], PrintingJob.prototype, "title", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], PrintingJob.prototype, "description", void 0);
__decorate([
    Column({ name: 'customer_name', type: 'varchar', length: 160, nullable: true }),
    __metadata("design:type", Object)
], PrintingJob.prototype, "customerName", void 0);
__decorate([
    Column({ name: 'employee_id', type: 'uuid' }),
    __metadata("design:type", String)
], PrintingJob.prototype, "employeeId", void 0);
__decorate([
    Column({
        name: 'employee_membership_id',
        type: 'uuid',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], PrintingJob.prototype, "employeeMembershipId", void 0);
__decorate([
    Column({ name: 'idempotency_key', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], PrintingJob.prototype, "idempotencyKey", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'employee_id' }),
    __metadata("design:type", User)
], PrintingJob.prototype, "employee", void 0);
__decorate([
    Column({ name: 'rate_id', type: 'uuid', nullable: true }),
    __metadata("design:type", Object)
], PrintingJob.prototype, "rateId", void 0);
__decorate([
    ManyToOne(() => PrintingRate, { onDelete: 'SET NULL', nullable: true }),
    JoinColumn({ name: 'rate_id' }),
    __metadata("design:type", Object)
], PrintingJob.prototype, "rate", void 0);
__decorate([
    Column({ name: 'page_count', type: 'integer', default: 1 }),
    __metadata("design:type", Number)
], PrintingJob.prototype, "pageCount", void 0);
__decorate([
    Column({ type: 'integer', default: 1 }),
    __metadata("design:type", Number)
], PrintingJob.prototype, "copies", void 0);
__decorate([
    Column({ name: 'payment_method', type: 'varchar', length: 30, default: PaymentMethod.CASH }),
    __metadata("design:type", String)
], PrintingJob.prototype, "paymentMethod", void 0);
__decorate([
    Column({ name: 'payment_status', type: 'varchar', length: 20, default: 'PAID' }),
    __metadata("design:type", String)
], PrintingJob.prototype, "paymentStatus", void 0);
__decorate([
    Column({ type: 'numeric', precision: 14, scale: 2 }),
    __metadata("design:type", String)
], PrintingJob.prototype, "price", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: PrintingJobStatus.PENDING }),
    __metadata("design:type", String)
], PrintingJob.prototype, "status", void 0);
__decorate([
    Column({ name: 'due_date', type: 'date', nullable: true }),
    __metadata("design:type", Object)
], PrintingJob.prototype, "dueDate", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PrintingJob.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PrintingJob.prototype, "updatedAt", void 0);
PrintingJob = __decorate([
    Entity({ name: 'printing_jobs' }),
    Index('printing_jobs_company_id_id_unique', ['companyId', 'id'], {
        unique: true,
    }),
    Index('printing_jobs_company_created_idx', ['companyId', 'createdAt']),
    Index('printing_jobs_company_reference_unique', ['companyId', 'reference'], { unique: true, where: '"company_id" IS NOT NULL' }),
    Index('printing_jobs_legacy_reference_unique', ['reference'], { unique: true, where: '"company_id" IS NULL' }),
    Index('printing_jobs_company_idempotency_key_unique', ['companyId', 'idempotencyKey'], {
        unique: true,
        where: '"company_id" IS NOT NULL AND "idempotency_key" IS NOT NULL',
    }),
    Index('printing_jobs_legacy_idempotency_key_unique', ['idempotencyKey'], {
        unique: true,
        where: '"company_id" IS NULL AND "idempotency_key" IS NOT NULL',
    })
], PrintingJob);
export { PrintingJob };
//# sourceMappingURL=printing-job.entity.js.map