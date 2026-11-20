import { MigrationInterface, QueryRunner } from "typeorm";

export class DescriptionColumnFix21795091630014 implements MigrationInterface {
    name = 'DescriptionColumnFix21795091630014'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`job_post\` DROP COLUMN \`description\``);
        await queryRunner.query(`ALTER TABLE \`job_post\` ADD \`description\` varchar(1000) NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`job_post\` DROP COLUMN \`description\``);
        await queryRunner.query(`ALTER TABLE \`job_post\` ADD \`description\` varchar(255) NOT NULL`);
    }

}
