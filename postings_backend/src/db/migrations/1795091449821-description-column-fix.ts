import { MigrationInterface, QueryRunner } from "typeorm";

export class DescriptionColumnFix1795091449821 implements MigrationInterface {
    name = 'DescriptionColumnFix1795091449821'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`company\` ADD UNIQUE INDEX \`IDX_b962330e4a4822cc642e8b0179\` (\`url_formatted_name\`)`);
        await queryRunner.query(`ALTER TABLE \`company\` ADD UNIQUE INDEX \`IDX_a76c5cd486f7779bd9c319afd2\` (\`name\`)`);
        await queryRunner.query(`ALTER TABLE \`job_post\` DROP COLUMN \`description\``);
        await queryRunner.query(`ALTER TABLE \`job_post\` ADD \`description\` varchar(255) NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`job_post\` DROP COLUMN \`description\``);
        await queryRunner.query(`ALTER TABLE \`job_post\` ADD \`description\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`company\` DROP INDEX \`IDX_a76c5cd486f7779bd9c319afd2\``);
        await queryRunner.query(`ALTER TABLE \`company\` DROP INDEX \`IDX_b962330e4a4822cc642e8b0179\``);
    }

}
