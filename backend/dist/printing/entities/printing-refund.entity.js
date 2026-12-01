var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, Index, PrimaryGeneratedColumn, } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { PrintingJob } from './printing-job.entity.js';
let PrintingRefund = class PrintingRefund {
    id;
    companyId;
    printingJobId;
    printingJob;
    amount;
    paymentMethod;
    reason;
    refundedById;
    refundedByMembershipId;
    refundedBy;
    refundedAt;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], PrintingRefund.prototype, "id", void 0);
__decorate([
    Column({ name: 'company_id', type: 'uuid', nullable: true, select: false }),
    __metadata("design:type", Object)
], PrintingRefund.prototype, "companyId", void 0);
__decorate([
    Column({ name: 'printing_job_id', type: 'uuid' }),
    __metadata("design:type", String)
], PrintingRefund.prototype, "printingJobId", void 0);
__decorate([
    ManyToOne(() => PrintingJob, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'printing_job_id' }),
    __metadata("design:type", Object)
], PrintingRefund.prototype, "printingJob", void 0);
__decorate([
    Column({ type: 'numeric', precision: 16, scale: 2 }),
    __metadata("design:type", String)
], PrintingRefund.prototype, "amount", void 0);
__decorate([
    Column({ name: 'payment_method', type: 'varchar', length: 30 }),
    __metadata("design:type", String)
], PrintingRefund.prototype, "paymentMethod", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], PrintingRefund.prototype, "reason", void 0);
__decorate([
    Column({ name: 'refunded_by_id', type: 'uuid' }),
    __metadata("design:type", String)
], PrintingRefund.prototype, "refundedById", void 0);
__decorate([
    Column({
        name: 'refunded_by_membership_id',
        type: 'uuid',
        nullable: true,
        select: false,
    }),
    __metadata("design:type", Object)
], PrintingRefund.prototype, "refundedByMembershipId", void 0);
__decorate([
    ManyToOne(() => User, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'refunded_by_id' }),
    __metadata("design:type", Object)
], PrintingRefund.prototype, "refundedBy", void 0);
__decorate([
    CreateDateColumn({ name: 'refunded_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PrintingRefund.prototype, "refundedAt", void 0);
PrintingRefund = __decorate([
    Entity({ name: 'printing_job_refunds' }),
    Index('printing_job_refunds_company_job_unique', ['companyId', 'printingJobId'], { unique: true, where: '"company_id" IS NOT NULL' }),
    Index('printing_job_refunds_legacy_job_unique', ['printingJobId'], { unique: true, where: '"company_id" IS NULL' })
], PrintingRefund);
export { PrintingRefund };
//# sourceMappingURL=printing-refund.entity.js.map