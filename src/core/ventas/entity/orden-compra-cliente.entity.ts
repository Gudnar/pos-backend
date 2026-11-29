import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'

// VENCIDA no se guarda: se deduce de fecha_entrega_max en una orden ABIERTA
export const EstadoOrdenCliente = {
  ABIERTA: 'ABIERTA',
  CERRADA: 'CERRADA',
  ANULADA: 'ANULADA',
}

/**
 * Orden de compra que emite un cliente (ORD-MAP-001). Una orden puede tener varias ventas
 * (entregas parciales); la venta guarda la orden y una copia de su código para la nota impresa.
 */
@Entity({ name: 'orden_compra_cliente', schema: process.env.DB_SCHEMA || 'public' })
@Index(['clienteId', 'contactoClienteId'])
export class OrdenCompraCliente extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  id: string

  @Column({ name: 'cliente_id', type: 'bigint' })
  clienteId: string

  @Column({ name: 'contacto_cliente_id', type: 'uuid' })
  contactoClienteId: string

  // Correlativo dentro del cliente: 1 → ORD-MAP-001
  @Column({ name: 'correlativo', type: 'int' })
  correlativo: number

  @Column({ name: 'codigo', length: 30 })
  codigo: string

  // N° de orden propio del cliente, si su empresa lo maneja
  @Column({ name: 'nro_orden_cliente', type: 'varchar', length: 60, nullable: true })
  nroOrdenCliente?: string | null

  @Column({ name: 'fecha_emision', type: 'date' })
  fechaEmision: string

  @Column({ name: 'fecha_entrega_max', type: 'date', nullable: true })
  fechaEntregaMax?: string | null

  @Column({ name: 'monto_referencial', type: 'decimal', precision: 14, scale: 2, nullable: true })
  montoReferencial?: number | null

  @Column({ name: 'observaciones', type: 'text', nullable: true })
  observaciones?: string | null

  @Column({ name: 'estado_orden', length: 20, default: EstadoOrdenCliente.ABIERTA })
  estadoOrden: string

  constructor(data?: Partial<OrdenCompraCliente>) {
    super(data)
    if (data) Object.assign(this, data)
  }
}
