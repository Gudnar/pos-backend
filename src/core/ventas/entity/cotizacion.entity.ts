import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'

// VENCIDA no se guarda: se deduce de valido_hasta en una cotización VIGENTE
export const EstadoCotizacion = {
  VIGENTE: 'VIGENTE',
  CONVERTIDA: 'CONVERTIDA',
  ANULADA: 'ANULADA',
}

/** Cotización: no mueve stock ni caja. Al convertirse queda vinculada a la venta que generó. */
@Entity({ name: 'cotizacion', schema: process.env.DB_SCHEMA || 'public' })
@Index(['clienteId', 'nroCotizacion'])
export class Cotizacion extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  id: string

  @Column({ name: 'cliente_id', type: 'bigint' })
  clienteId: string

  @Column({ name: 'sucursal_id', type: 'uuid' })
  sucursalId: string

  @Column({ name: 'usuario_id', type: 'bigint' })
  usuarioId: string

  @Column({ name: 'nro_cotizacion', length: 50 })
  nroCotizacion: string

  @Column({ name: 'fecha', type: 'date' })
  fecha: string

  @Column({ name: 'valido_hasta', type: 'date', nullable: true })
  validoHasta?: string

  @Column({ name: 'estado_cotizacion', length: 20, default: EstadoCotizacion.VIGENTE })
  estadoCotizacion: string

  @Column({ name: 'tipo_precio', length: 10, nullable: true })
  tipoPrecio?: string

  @Column({ name: 'contacto_cliente_id', type: 'uuid', nullable: true })
  contactoClienteId?: string

  @Column({ name: 'nombre_cliente', length: 200, nullable: true })
  nombreCliente?: string

  @Column({ name: 'nit_ci', length: 30, nullable: true })
  nitCi?: string

  @Column({ name: 'telefono_cliente', length: 60, nullable: true })
  telefonoCliente?: string

  // ── Condiciones comerciales impresas debajo del detalle ──────────────────────
  @Column({ name: 'tipo_venta', type: 'varchar', length: 150, nullable: true })
  tipoVenta?: string | null

  @Column({ name: 'forma_entrega', type: 'varchar', length: 300, nullable: true })
  formaEntrega?: string | null

  @Column({ name: 'tiempo_entrega', type: 'varchar', length: 300, nullable: true })
  tiempoEntrega?: string | null

  @Column({ name: 'forma_pago', type: 'text', nullable: true })
  formaPago?: string | null

  // Fuente de fondos (cuenta bancaria) cuyos datos se imprimen en la forma de pago
  @Column({ name: 'fuente_id', type: 'uuid', nullable: true })
  fuenteId?: string | null

  @Column({ name: 'observaciones', type: 'text', nullable: true })
  observaciones?: string

  @Column({ name: 'total', type: 'decimal', precision: 14, scale: 2 })
  total: number

  // ── Conversión a venta ─────────────────────────────────────────────────────
  @Column({ name: 'venta_id', type: 'uuid', nullable: true })
  ventaId?: string | null

  @Column({ name: 'fecha_conversion', type: 'timestamp without time zone', nullable: true })
  fechaConversion?: Date | null

  constructor(data?: Partial<Cotizacion>) {
    super(data)
    if (data) Object.assign(this, data)
  }
}
