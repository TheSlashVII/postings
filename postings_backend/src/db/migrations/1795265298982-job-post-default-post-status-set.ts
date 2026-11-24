import { MigrationInterface, QueryRunner } from "typeorm";

export class JobPostDefaultPostStatusSet1795265298982 implements MigrationInterface {
    name = 'JobPostDefaultPostStatusSet1795265298982'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`job_post\` CHANGE \`post_status\` \`post_status\` varchar(255) NOT NULL DEFAULT 'Open'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`job_post\` CHANGE \`post_status\` \`post_status\` varchar(255) NOT NULL`);
    }

}
