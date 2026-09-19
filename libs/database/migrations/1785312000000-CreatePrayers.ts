import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatePrayers1785312000000 implements MigrationInterface {
    name = 'CreatePrayers1785312000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "prayers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "slug" character varying NOT NULL, "name" character varying NOT NULL, "subtitle" character varying NOT NULL DEFAULT '', "icon" character varying NOT NULL DEFAULT '🙏', "category" character varying NOT NULL DEFAULT 'traditional', "duration" character varying NOT NULL DEFAULT '1 min', "body" text NOT NULL DEFAULT '', "sort_order" integer NOT NULL DEFAULT 0, "is_published" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_8d7c3c9f1a2b4e5d6f7a8b9c0d1" UNIQUE ("slug"), CONSTRAINT "PK_9e8d7c6b5a4f3e2d1c0b9a8f7e6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_prayers_sort_order" ON "prayers" ("sort_order")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_prayers_sort_order"`);
        await queryRunner.query(`DROP TABLE "prayers"`);
    }
}
