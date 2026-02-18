import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCategoryColum1771228710501 implements MigrationInterface {
  name = 'AddCategoryColum1771228710501';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "campaigns" ADD "category" character varying(255)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "campaigns" DROP COLUMN "category"`);
  }
}
