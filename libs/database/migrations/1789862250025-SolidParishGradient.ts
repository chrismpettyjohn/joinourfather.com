import { MigrationInterface, QueryRunner } from "typeorm";

export class SolidParishGradient1789862250025 implements MigrationInterface {
    name = 'SolidParishGradient1789862250025'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`UPDATE "parishes" SET "gradient" = trim(split_part("gradient", ',', 1)) WHERE "gradient" LIKE '%,%'`);
        await queryRunner.query(`ALTER TABLE "parishes" ALTER COLUMN "gradient" SET DEFAULT 'var(--primary)'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "parishes" ALTER COLUMN "gradient" SET DEFAULT 'var(--primary), var(--accent-gold)'`);
    }

}
