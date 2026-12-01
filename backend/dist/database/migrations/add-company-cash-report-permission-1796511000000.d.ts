import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class AddCompanyCashReportPermission1796511000000 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
