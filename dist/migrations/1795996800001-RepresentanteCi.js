"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RepresentanteCi1795996800001 = void 0;
class RepresentanteCi1795996800001 {
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE representante ADD COLUMN IF NOT EXISTS ci varchar(30)`);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE representante DROP COLUMN IF EXISTS ci`);
    }
}
exports.RepresentanteCi1795996800001 = RepresentanteCi1795996800001;
//# sourceMappingURL=1795996800001-RepresentanteCi.js.map