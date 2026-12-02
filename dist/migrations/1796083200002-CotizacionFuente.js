"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CotizacionFuente1796083200002 = void 0;
class CotizacionFuente1796083200002 {
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE cotizacion ADD COLUMN IF NOT EXISTS fuente_id uuid`);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE cotizacion DROP COLUMN IF EXISTS fuente_id`);
    }
}
exports.CotizacionFuente1796083200002 = CotizacionFuente1796083200002;
//# sourceMappingURL=1796083200002-CotizacionFuente.js.map