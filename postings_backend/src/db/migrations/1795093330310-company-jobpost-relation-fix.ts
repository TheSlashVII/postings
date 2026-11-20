import { MigrationInterface, QueryRunner } from "typeorm";

export class CompanyJobpostRelationFix1795093330310 implements MigrationInterface {
    name = 'CompanyJobpostRelationFix1795093330310'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`job_post\` ADD \`id_company\` varchar(36) NULL`);
        await queryRunner.query(`ALTER TABLE \`job_post\` ADD CONSTRAINT \`FK_b29113a67164ae13c401e1da8cd\` FOREIGN KEY (\`id_company\`) REFERENCES \`company\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`job_post\` DROP FOREIGN KEY \`FK_b29113a67164ae13c401e1da8cd\``);
        await queryRunner.query(`ALTER TABLE \`job_post\` DROP COLUMN \`id_company\``);
    }

}
