"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsuarioCi1795996800000 = void 0;
class UsuarioCi1795996800000 {
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE usuario ADD COLUMN IF NOT EXISTS ci varchar(30)`);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE usuario DROP COLUMN IF EXISTS ci`);
    }
}
exports.UsuarioCi1795996800000 = UsuarioCi1795996800000;
//# sourceMappingURL=1795996800000-UsuarioCi.js.map