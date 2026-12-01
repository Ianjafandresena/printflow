import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class AddUserApproval1795720000000 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
