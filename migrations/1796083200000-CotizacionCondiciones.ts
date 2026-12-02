import { MigrationInterface, QueryRunner } from 'typeorm'

/** Cotización: condiciones comerciales (tipo de venta, entrega, pago) y procedencia/fábrica por producto */
export class CotizacionCondiciones1796083200000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE cotizacion
        ADD COLUMN IF NOT EXISTS tipo_venta varchar(150),
        ADD COLUMN IF NOT EXISTS forma_entrega varchar(300),
        ADD COLUMN IF NOT EXISTS tiempo_entrega varchar(300),
        ADD COLUMN IF NOT EXISTS forma_pago text
    `)
    await queryRunner.query(`
      ALTER TABLE cotizacion_detalle
        ADD COLUMN IF NOT EXISTS procedencia varchar(150),
        ADD COLUMN IF NOT EXISTS fabrica varchar(150)
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE cotizacion_detalle DROP COLUMN IF EXISTS procedencia, DROP COLUMN IF EXISTS fabrica`)
    await queryRunner.query(`ALTER TABLE cotizacion DROP COLUMN IF EXISTS tipo_venta, DROP COLUMN IF EXISTS forma_entrega, DROP COLUMN IF EXISTS tiempo_entrega, DROP COLUMN IF EXISTS forma_pago`)
  }
}
