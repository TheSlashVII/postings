import { MigrationInterface, QueryRunner } from "typeorm";

export class ApplicationStatusAppliedColumnDeletion1796582046505 implements MigrationInterface {
    name = 'ApplicationStatusAppliedColumnDeletion1796582046505'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`application_status\` DROP COLUMN \`applied\``);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`application_status\` ADD \`applied\` tinyint NOT NULL`);
    }

}
