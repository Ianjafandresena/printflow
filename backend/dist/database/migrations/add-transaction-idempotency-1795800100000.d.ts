import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class AddTransactionIdempotency1795800100000 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
