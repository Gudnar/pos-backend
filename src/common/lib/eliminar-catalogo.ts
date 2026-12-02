import { BadRequestException } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { Status, Transacccion } from '../constants'

const schema = process.env.DB_SCHEMA || 'public'

/**
 * Elimina (soft delete) los productos de las subcategorías indicadas, para que no sigan apareciendo
 * en ventas, compras e inventario. Si alguno todavía tiene stock no se elimina nada: hay que
 * darlo de baja o transferirlo antes, para no perder inventario sin darse cuenta.
 */
export async function eliminarProductosDeSubcategorias(
  manager: EntityManager, clienteId: string, subcategoriaIds: string[], usuarioId: string,
): Promise<number> {
  if (!subcategoriaIds.length) return 0
  const conStock: { nombre: string; stock: string }[] = await manager.query(
    `SELECT p.nombre, SUM(l.cantidad_actual) AS stock
       FROM ${schema}.producto p
       JOIN ${schema}.lote l ON l.producto_id = p.id AND l._estado = $3
      WHERE p.cliente_id = $1 AND p.subcategoria_id = ANY($2) AND p._estado = $3
      GROUP BY p.id, p.nombre
     HAVING SUM(l.cantidad_actual) > 0
      ORDER BY p.nombre`,
    [clienteId, subcategoriaIds, Status.ACTIVE])
  if (conStock.length) {
    const lista = conStock.slice(0, 5).map(p => `${p.nombre} (${Number(p.stock).toLocaleString('es-BO')})`).join(', ')
    const mas = conStock.length > 5 ? ` y ${conStock.length - 5} más` : ''
    throw new BadRequestException(
      `No se puede eliminar: ${conStock.length} producto(s) todavía tienen stock: ${lista}${mas}. Da de baja o transfiere ese stock primero`)
  }
  const res = await manager.query(
    `UPDATE ${schema}.producto
        SET _estado = $4, _transaccion = $5, _usuario_modificacion = $6, _fecha_modificacion = now()
      WHERE cliente_id = $1 AND subcategoria_id = ANY($2) AND _estado = $3`,
    [clienteId, subcategoriaIds, Status.ACTIVE, Status.ELIMINATE, Transacccion.ELIMINAR, usuarioId])
  return Array.isArray(res) ? Number(res[1] || 0) : 0
}
