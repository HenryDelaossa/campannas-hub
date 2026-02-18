import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1771227488462 implements MigrationInterface {
  name = 'InitialSchema1771227488462';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "form_templates" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "description" character varying NOT NULL, "fields" jsonb NOT NULL, "created_by" character varying NOT NULL, "created_at" bigint NOT NULL, "updated_at" bigint NOT NULL, CONSTRAINT "PK_dda93f70be71cb4a2e496b5ae49" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4bfb06e2a63d8b57652edfb72e" ON "form_templates" ("name") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_46364c622e51ef5d94bc597c89" ON "form_templates" ("created_by") `,
    );
    await queryRunner.query(
      `CREATE TABLE "campaigns" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "description" text NOT NULL, "start_date" bigint NOT NULL, "end_date" bigint NOT NULL, "participant_limit" integer NOT NULL, "current_participants" integer NOT NULL DEFAULT '0', "form_fields" jsonb NOT NULL, "form_template_id" uuid, "enabled" boolean NOT NULL DEFAULT true, "created_by" uuid NOT NULL, "created_at" bigint NOT NULL, "updated_at" bigint NOT NULL, CONSTRAINT "PK_831e3fcd4fc45b4e4c3f57a9ee4" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4704eed782ba3e8513e8b1737e" ON "campaigns" ("form_template_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_49da41a196c3d2bd6f5ce1dc3b" ON "campaigns" ("created_by") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_cad7f76cf7b885903f558fc56e" ON "campaigns" ("enabled", "start_date", "end_date") `,
    );
    await queryRunner.query(
      `CREATE TABLE "applications" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "campaign_id" uuid NOT NULL, "user_id" uuid NOT NULL, "form_data" jsonb NOT NULL, "applied_at" bigint NOT NULL, CONSTRAINT "UQ_249499bbb6ca17f116271336a37" UNIQUE ("campaign_id", "user_id"), CONSTRAINT "PK_938c0a27255637bde919591888f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e659cf28f167dcd4ed4148c601" ON "applications" ("campaign_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9e7594d5b474d9cbebba15c1ae" ON "applications" ("user_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "sessions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "access_token" character varying NOT NULL, "refresh_token" character varying NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "expires_at" TIMESTAMP NOT NULL, "refresh_expires_at" TIMESTAMP NOT NULL, CONSTRAINT "UQ_b02a7acc05fe8194bed8433cf25" UNIQUE ("access_token"), CONSTRAINT "UQ_c862499023be8feec98129d4e96" UNIQUE ("refresh_token"), CONSTRAINT "PK_3238ef96f18b355b671619111bc" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_085d540d9f418cfbdc7bd55bb1" ON "sessions" ("user_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9cfe37d28c3b229a350e086d94" ON "sessions" ("expires_at") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c66f295b2acc052c0cb06d3517" ON "sessions" ("refresh_expires_at") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."users_role_enum" AS ENUM('user', 'admin')`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying NOT NULL, "password_hash" character varying NOT NULL, "first_name" character varying NOT NULL, "last_name" character varying NOT NULL, "phone" character varying NOT NULL, "phone_country_code" character varying NOT NULL, "address" character varying NOT NULL, "address_country" character varying NOT NULL, "document_type" character varying NOT NULL, "document_number" character varying NOT NULL, "birth_country" character varying NOT NULL, "role" "public"."users_role_enum" NOT NULL DEFAULT 'user', "terms_accepted_at" bigint NOT NULL, "password_created_at" bigint NOT NULL, "created_at" bigint NOT NULL, CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_5f6c1b67ac12a1e7eb454a48e5" ON "users" ("document_number") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_ace513fa30d485cfd25c11a9e4" ON "users" ("role") `,
    );
    await queryRunner.query(
      `ALTER TABLE "campaigns" ADD CONSTRAINT "FK_49da41a196c3d2bd6f5ce1dc3b5" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "campaigns" ADD CONSTRAINT "FK_4704eed782ba3e8513e8b1737e9" FOREIGN KEY ("form_template_id") REFERENCES "form_templates"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "applications" ADD CONSTRAINT "FK_e659cf28f167dcd4ed4148c601f" FOREIGN KEY ("campaign_id") REFERENCES "campaigns"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "applications" ADD CONSTRAINT "FK_9e7594d5b474d9cbebba15c1ae7" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sessions" ADD CONSTRAINT "FK_085d540d9f418cfbdc7bd55bb19" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "sessions" DROP CONSTRAINT "FK_085d540d9f418cfbdc7bd55bb19"`,
    );
    await queryRunner.query(
      `ALTER TABLE "applications" DROP CONSTRAINT "FK_9e7594d5b474d9cbebba15c1ae7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "applications" DROP CONSTRAINT "FK_e659cf28f167dcd4ed4148c601f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "campaigns" DROP CONSTRAINT "FK_4704eed782ba3e8513e8b1737e9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "campaigns" DROP CONSTRAINT "FK_49da41a196c3d2bd6f5ce1dc3b5"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_ace513fa30d485cfd25c11a9e4"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_5f6c1b67ac12a1e7eb454a48e5"`,
    );
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_c66f295b2acc052c0cb06d3517"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_9cfe37d28c3b229a350e086d94"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_085d540d9f418cfbdc7bd55bb1"`,
    );
    await queryRunner.query(`DROP TABLE "sessions"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_9e7594d5b474d9cbebba15c1ae"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_e659cf28f167dcd4ed4148c601"`,
    );
    await queryRunner.query(`DROP TABLE "applications"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_cad7f76cf7b885903f558fc56e"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_49da41a196c3d2bd6f5ce1dc3b"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_4704eed782ba3e8513e8b1737e"`,
    );
    await queryRunner.query(`DROP TABLE "campaigns"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_46364c622e51ef5d94bc597c89"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_4bfb06e2a63d8b57652edfb72e"`,
    );
    await queryRunner.query(`DROP TABLE "form_templates"`);
  }
}
