import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'printing_rates' })
@Index('printing_rates_company_id_id_unique', ['companyId', 'id'], {
  unique: true,
})
@Index('printing_rates_company_id_idx', ['companyId', 'isActive'])
@Index(
  'printing_rates_company_definition_unique',
  ['companyId', 'serviceType', 'paperFormat', 'colorMode'],
  { unique: true, where: '"company_id" IS NOT NULL' },
)
@Index(
  'printing_rates_legacy_definition_unique',
  ['serviceType', 'paperFormat', 'colorMode'],
  { unique: true, where: '"company_id" IS NULL' },
)
export class PrintingRate {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true, select: false })
  companyId!: string | null;

  @Column({ name: 'service_type', type: 'varchar', length: 100 })
  serviceType!: string;

  @Column({ name: 'paper_format', type: 'varchar', length: 40 })
  paperFormat!: string;

  @Column({ name: 'color_mode', type: 'varchar', length: 20 })
  colorMode!: 'COLOR' | 'BW';

  @Column({ name: 'price_per_page', type: 'numeric', precision: 14, scale: 2 })
  pricePerPage!: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
