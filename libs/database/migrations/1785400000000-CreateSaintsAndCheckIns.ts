import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * `saints` and `check_ins` shipped as entities but never got a migration - the
 * suites ran against sqlite with `synchronize: true`, which created them
 * silently, so nothing ever noticed. On a real database built from migrations
 * alone, every /api/saint and /api/check-in request fails on a missing relation.
 */
export class CreateSaintsAndCheckIns1785400000000 implements MigrationInterface {
  name = 'CreateSaintsAndCheckIns1785400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "saints" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "feastDate" character varying NOT NULL, "patronage" text NOT NULL DEFAULT '', "biography" text NOT NULL DEFAULT '', "prayer" text NOT NULL DEFAULT '', "avatar" character varying NOT NULL DEFAULT '🕯️', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_saints_id" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`CREATE INDEX "IDX_saints_feast_date" ON "saints" ("feastDate")`);

    await queryRunner.query(
      `CREATE TABLE "check_ins" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "parish_id" uuid NOT NULL, "notes" text NOT NULL DEFAULT '', "visited_at" TIMESTAMP NOT NULL DEFAULT now(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_check_ins_id" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "check_ins" ADD CONSTRAINT "FK_7b8c2fc47cf37006c80fc5e80a9" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "check_ins" ADD CONSTRAINT "FK_efd849daaed5c820f7dd070a3f0" FOREIGN KEY ("parish_id") REFERENCES "parishes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(`CREATE INDEX "IDX_check_ins_user_id" ON "check_ins" ("user_id")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_check_ins_user_id"`);
    await queryRunner.query(`ALTER TABLE "check_ins" DROP CONSTRAINT "FK_efd849daaed5c820f7dd070a3f0"`);
    await queryRunner.query(`ALTER TABLE "check_ins" DROP CONSTRAINT "FK_7b8c2fc47cf37006c80fc5e80a9"`);
    await queryRunner.query(`DROP TABLE "check_ins"`);
    await queryRunner.query(`DROP INDEX "IDX_saints_feast_date"`);
    await queryRunner.query(`DROP TABLE "saints"`);
  }
}
