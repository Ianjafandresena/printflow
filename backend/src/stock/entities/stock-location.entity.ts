import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'stock_locations' })
@Index('stock_locations_company_name_unique', ['companyId', 'name'], {
  unique: true,
  where: '"company_id" IS NOT NULL',
})
@Index('stock_locations_legacy_name_unique', ['name'], {
  unique: true,
  where: '"company_id" IS NULL',
})
@Index('stock_locations_company_id_id_unique', ['companyId', 'id'], {
  unique: true,
})
export class StockLocation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'company_id', type: 'uuid', nullable: true })
  companyId!: string | null;

  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @Column({ name: 'is_default', type: 'boolean', default: false })
  isDefault!: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
