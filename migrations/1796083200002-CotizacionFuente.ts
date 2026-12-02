import { MigrationInterface, QueryRunner } from 'typeorm'

/** Cotización: fuente de fondos (cuenta bancaria) cuyos datos se imprimen en la forma de pago */
export class CotizacionFuente1796083200002 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE cotizacion ADD COLUMN IF NOT EXISTS fuente_id uuid`)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE cotizacion DROP COLUMN IF EXISTS fuente_id`)
  }
}
