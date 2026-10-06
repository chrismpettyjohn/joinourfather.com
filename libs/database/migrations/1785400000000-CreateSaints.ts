import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * `saints` shipped as an entity but never got a migration - the suites ran
 * against sqlite with `synchronize: true`, which created it silently, so
 * nothing ever noticed. On a real database built from migrations alone, every
 * /api/saint request fails on a missing relation.
 *
 * This migration was applied under the name CreateSaintsAndCheckIns before it
 * was renamed, so databases that ran it then see it as pending again. The
 * statements are IF NOT EXISTS so re-running it there is a no-op.
 */
export class CreateSaints1785400000000 implements MigrationInterface {
  name = 'CreateSaints1785400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "saints" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "feastDate" character varying NOT NULL, "patronage" text NOT NULL DEFAULT '', "biography" text NOT NULL DEFAULT '', "prayer" text NOT NULL DEFAULT '', "avatar" character varying NOT NULL DEFAULT '🕯️', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_saints_id" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_saints_feast_date" ON "saints" ("feastDate")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_saints_feast_date"`);
    await queryRunner.query(`DROP TABLE "saints"`);
  }
}
