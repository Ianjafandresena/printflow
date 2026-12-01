import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class AddUserAvatar1795810000000 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
