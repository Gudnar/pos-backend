"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eliminarProductosDeSubcategorias = void 0;
const common_1 = require("@nestjs/common");
const constants_1 = require("../constants");
const schema = process.env.DB_SCHEMA || 'public';
async function eliminarProductosDeSubcategorias(manager, clienteId, subcategoriaIds, usuarioId) {
    if (!subcategoriaIds.length)
        return 0;
    const conStock = await manager.query(`SELECT p.nombre, SUM(l.cantidad_actual) AS stock
       FROM ${schema}.producto p
       JOIN ${schema}.lote l ON l.producto_id = p.id AND l._estado = $3
      WHERE p.cliente_id = $1 AND p.subcategoria_id = ANY($2) AND p._estado = $3
      GROUP BY p.id, p.nombre
     HAVING SUM(l.cantidad_actual) > 0
      ORDER BY p.nombre`, [clienteId, subcategoriaIds, constants_1.Status.ACTIVE]);
    if (conStock.length) {
        const lista = conStock.slice(0, 5).map(p => `${p.nombre} (${Number(p.stock).toLocaleString('es-BO')})`).join(', ');
        const mas = conStock.length > 5 ? ` y ${conStock.length - 5} más` : '';
        throw new common_1.BadRequestException(`No se puede eliminar: ${conStock.length} producto(s) todavía tienen stock: ${lista}${mas}. Da de baja o transfiere ese stock primero`);
    }
    const res = await manager.query(`UPDATE ${schema}.producto
        SET _estado = $4, _transaccion = $5, _usuario_modificacion = $6, _fecha_modificacion = now()
      WHERE cliente_id = $1 AND subcategoria_id = ANY($2) AND _estado = $3`, [clienteId, subcategoriaIds, constants_1.Status.ACTIVE, constants_1.Status.ELIMINATE, constants_1.Transacccion.ELIMINAR, usuarioId]);
    return Array.isArray(res) ? Number(res[1] || 0) : 0;
}
exports.eliminarProductosDeSubcategorias = eliminarProductosDeSubcategorias;
//# sourceMappingURL=eliminar-catalogo.js.map