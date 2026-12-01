import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { PaymentMethod, SaleStatus } from '../sale-status.enum.js';
import { SaleItem } from './sale-item.entity.js';
import { SaleRefund } from './sale-refund.entity.js';

@Entity({ name: 'sales' })
@Index('sales_company_id_id_unique', ['companyId', 'id'], { unique: true })
@Index('sales_company_reference_unique', ['companyId', 'reference'], {
  unique: true,
})
@Index('sales_legacy_reference_unique', ['reference'], {
  unique: true,
  where: '"company_id" IS NULL',
})
@Index(
  'sales_company_idempotency_key_unique',
  ['companyId', 'idempotencyKey'],
  {
    unique: true,
    where: '"company_id" IS NOT NULL AND "idempotency_key" IS NOT NULL',
  },
)
@Index('sales_legacy_idempotency_key_unique', ['idempotencyKey'], {
  unique: true,
  where: '"company_id" IS NULL AND "idempotency_key" IS NOT NULL',
})
export class Sale {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ type: 'varchar', length: 40 })
  reference!: string;

  @Column({ name: 'employee_id', type: 'uuid' })
  employeeId!: string;

  @Column({
    name: 'employee_membership_id',
    type: 'uuid',
    nullable: true,
    select: false,
  })
  employeeMembershipId!: string | null;

  @Column({ name: 'idempotency_key', type: 'uuid', nullable: true })
  idempotencyKey!: string | null;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'employee_id' })
  employee!: User;

  @Column({ name: 'customer_name', type: 'varchar', length: 160, nullable: true })
  customerName!: string | null;

  @Column({ name: 'payment_method', type: 'varchar', length: 30 })
  paymentMethod!: PaymentMethod;

  @Column({ type: 'varchar', length: 20 })
  status!: SaleStatus;

  @Column({ type: 'numeric', precision: 16, scale: 2 })
  total!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @OneToMany(() => SaleItem, (item) => item.sale)
  items!: Relation<SaleItem[]>;

  @OneToMany(() => SaleRefund, (refund) => refund.sale)
  refunds!: Relation<SaleRefund[]>;
}
