import { MigrationInterface, QueryRunner } from 'typeorm'

/** País / procedencia del proveedor: sale como procedencia de sus productos en las cotizaciones */
export class ProveedorPais1796083200001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE proveedor ADD COLUMN IF NOT EXISTS pais varchar(100)`)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE proveedor DROP COLUMN IF EXISTS pais`)
  }
}
