import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class AddProcurementLifecycle1795900500000 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
