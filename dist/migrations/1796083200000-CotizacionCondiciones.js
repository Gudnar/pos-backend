"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CotizacionCondiciones1796083200000 = void 0;
class CotizacionCondiciones1796083200000 {
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE cotizacion
        ADD COLUMN IF NOT EXISTS tipo_venta varchar(150),
        ADD COLUMN IF NOT EXISTS forma_entrega varchar(300),
        ADD COLUMN IF NOT EXISTS tiempo_entrega varchar(300),
        ADD COLUMN IF NOT EXISTS forma_pago text
    `);
        await queryRunner.query(`
      ALTER TABLE cotizacion_detalle
        ADD COLUMN IF NOT EXISTS procedencia varchar(150),
        ADD COLUMN IF NOT EXISTS fabrica varchar(150)
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE cotizacion_detalle DROP COLUMN IF EXISTS procedencia, DROP COLUMN IF EXISTS fabrica`);
        await queryRunner.query(`ALTER TABLE cotizacion DROP COLUMN IF EXISTS tipo_venta, DROP COLUMN IF EXISTS forma_entrega, DROP COLUMN IF EXISTS tiempo_entrega, DROP COLUMN IF EXISTS forma_pago`);
    }
}
exports.CotizacionCondiciones1796083200000 = CotizacionCondiciones1796083200000;
//# sourceMappingURL=1796083200000-CotizacionCondiciones.js.map