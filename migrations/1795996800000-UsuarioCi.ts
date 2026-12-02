import { MigrationInterface, QueryRunner } from 'typeorm'

/** C.I. del usuario: sale en las firmas de la nota de venta, hoja de ruta y cotización */
export class UsuarioCi1795996800000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE usuario ADD COLUMN IF NOT EXISTS ci varchar(30)`)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE usuario DROP COLUMN IF EXISTS ci`)
  }
}
