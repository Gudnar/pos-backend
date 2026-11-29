"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdenCompraCliente1795824000000 = void 0;
class OrdenCompraCliente1795824000000 {
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE contacto_cliente ADD COLUMN IF NOT EXISTS codigo varchar(10)`);
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS orden_compra_cliente (
        _estado varchar(30) NOT NULL,
        _transaccion varchar(30) NOT NULL,
        _usuario_creacion bigint NOT NULL,
        _fecha_creacion timestamp NOT NULL DEFAULT now(),
        _usuario_modificacion bigint,
        _fecha_modificacion timestamp DEFAULT now(),
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        cliente_id bigint NOT NULL,
        contacto_cliente_id uuid NOT NULL,
        correlativo int NOT NULL,
        codigo varchar(30) NOT NULL,
        nro_orden_cliente varchar(60),
        fecha_emision date NOT NULL,
        fecha_entrega_max date,
        monto_referencial numeric(14,2),
        observaciones text,
        estado_orden varchar(20) NOT NULL DEFAULT 'ABIERTA'
      )
    `);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_b20c04138f01b568913565ce6d" ON orden_compra_cliente (cliente_id, contacto_cliente_id)`);
        await queryRunner.query(`
      ALTER TABLE venta
        ADD COLUMN IF NOT EXISTS orden_compra_id uuid,
        ADD COLUMN IF NOT EXISTS orden_compra_codigo varchar(30),
        ADD COLUMN IF NOT EXISTS orden_compra_nro_cliente varchar(60)
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE venta
        DROP COLUMN IF EXISTS orden_compra_id,
        DROP COLUMN IF EXISTS orden_compra_codigo,
        DROP COLUMN IF EXISTS orden_compra_nro_cliente
    `);
        await queryRunner.query(`DROP TABLE IF EXISTS orden_compra_cliente`);
        await queryRunner.query(`ALTER TABLE contacto_cliente DROP COLUMN IF EXISTS codigo`);
    }
}
exports.OrdenCompraCliente1795824000000 = OrdenCompraCliente1795824000000;
//# sourceMappingURL=1795824000000-OrdenCompraCliente.js.map