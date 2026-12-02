"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProveedorPais1796083200001 = void 0;
class ProveedorPais1796083200001 {
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE proveedor ADD COLUMN IF NOT EXISTS pais varchar(100)`);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE proveedor DROP COLUMN IF EXISTS pais`);
    }
}
exports.ProveedorPais1796083200001 = ProveedorPais1796083200001;
//# sourceMappingURL=1796083200001-ProveedorPais.js.map