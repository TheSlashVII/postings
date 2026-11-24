import { MigrationInterface, QueryRunner } from "typeorm";

export class JobOfferDateAdd1795201889975 implements MigrationInterface {
    name = 'JobOfferDateAdd1795201889975'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`job_post\` ADD \`created_date\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`job_post\` DROP COLUMN \`created_date\``);
    }

}
