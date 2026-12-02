import { MigrationInterface, QueryRunner } from "typeorm";

export class JobPostDescriptionSizeExtension1796231683818 implements MigrationInterface {
    name = 'JobPostDescriptionSizeExtension1796231683818'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`job_post\` DROP COLUMN \`description\``);
        await queryRunner.query(`ALTER TABLE \`job_post\` ADD \`description\` text NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`job_post\` DROP COLUMN \`description\``);
        await queryRunner.query(`ALTER TABLE \`job_post\` ADD \`description\` varchar(1000) NOT NULL`);
    }

}
