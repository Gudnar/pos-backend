import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { DataSource, EntityManager, Repository } from 'typeorm'
import { OrdenCompraCliente, EstadoOrdenCliente } from '../entity/orden-compra-cliente.entity'
import { ContactoCliente } from '../../contactos-clientes/entity/contacto-cliente.entity'
import { Status, Transacccion } from '../../../common/constants'
import { ActualizarOrdenClienteDto, CrearOrdenClienteDto } from '../dto/orden-compra-cliente.dto'

const schema = process.env.DB_SCHEMA || 'public'
const hoy = () => new Date().toISOString().slice(0, 10)

/** Órdenes de compra que emiten los clientes: ORD-<código cliente>-001, con varias ventas cada una. */
@Injectable()
export class OrdenesClienteService {
  constructor(
    @InjectRepository(OrdenCompraCliente) private readonly repo: Repository<OrdenCompraCliente>,
    private readonly ds: DataSource,
  ) {}

  /** Verifica la orden que se asigna a una venta y devuelve lo que la venta copia de ella. */
  static async datosParaVenta(
    manager: EntityManager, clienteId: string, ordenId: string | null | undefined, contactoClienteId: string | null | undefined,
  ): Promise<{ ordenCompraId: string | null; ordenCompraCodigo: string | null; ordenCompraNroCliente: string | null }> {
    if (!ordenId) return { ordenCompraId: null, ordenCompraCodigo: null, ordenCompraNroCliente: null }
    const orden = await manager.findOne(OrdenCompraCliente, { where: { id: ordenId, clienteId, estado: Status.ACTIVE } })
    if (!orden) throw new BadRequestException('La orden de compra no existe')
    if (orden.contactoClienteId !== contactoClienteId) {
      throw new BadRequestException(`La orden ${orden.codigo} pertenece a otro cliente`)
    }
    if (orden.estadoOrden !== EstadoOrdenCliente.ABIERTA) {
      throw new BadRequestException(`La orden ${orden.codigo} está ${orden.estadoOrden.toLowerCase()}`)
    }
    return { ordenCompraId: orden.id, ordenCompraCodigo: orden.codigo, ordenCompraNroCliente: orden.nroOrdenCliente || null }
  }

  async listar(clienteId: string, f: { id?: string; contactoClienteId?: string; estado?: string; q?: string; desde?: string; hasta?: string }) {
    const params: any[] = [clienteId, Status.ACTIVE]
    const where = ['o.cliente_id = $1', 'o._estado = $2']
    if (f.id) { params.push(f.id); where.push(`o.id = $${params.length}`) }
    if (f.contactoClienteId) { params.push(f.contactoClienteId); where.push(`o.contacto_cliente_id = $${params.length}`) }
    if (f.estado === 'VENCIDA') {
      params.push(EstadoOrdenCliente.ABIERTA, hoy())
      where.push(`o.estado_orden = $${params.length - 1} AND o.fecha_entrega_max < $${params.length}`)
    } else if (f.estado) { params.push(f.estado); where.push(`o.estado_orden = $${params.length}`) }
    if (f.desde) { params.push(f.desde); where.push(`o.fecha_emision >= $${params.length}`) }
    if (f.hasta) { params.push(f.hasta); where.push(`o.fecha_emision <= $${params.length}`) }
    if (f.q && f.q.trim()) {
      params.push(`%${f.q.trim()}%`)
      const n = params.length
      where.push(`(o.codigo ILIKE $${n} OR o.nro_orden_cliente ILIKE $${n} OR c.nombre ILIKE $${n} OR c.codigo ILIKE $${n})`)
    }
    const filas = await this.ds.query(
      `SELECT o.id, o.codigo, o.correlativo, o.nro_orden_cliente AS "nroOrdenCliente",
              o.fecha_emision::text AS "fechaEmision", o.fecha_entrega_max::text AS "fechaEntregaMax",
              o.monto_referencial AS "montoReferencial", o.observaciones, o.estado_orden AS "estadoOrden",
              o.contacto_cliente_id AS "contactoClienteId", c.nombre AS "clienteNombre", c.codigo AS "clienteCodigo",
              COALESCE(v.cant, 0)::int AS "cantidadVentas", COALESCE(v.total, 0) AS "totalVentas", COALESCE(v.pagado, 0) AS "totalPagado"
         FROM ${schema}.orden_compra_cliente o
         JOIN ${schema}.contacto_cliente c ON c.id = o.contacto_cliente_id
         LEFT JOIN LATERAL (
           SELECT COUNT(*) AS cant, SUM(total) AS total, SUM(LEAST(COALESCE(monto_pagado, 0), total)) AS pagado
             FROM ${schema}.venta
            WHERE orden_compra_id = o.id AND _estado = 'ACTIVO' AND estado_venta <> 'ANULADA'
         ) v ON true
        WHERE ${where.join(' AND ')}
        ORDER BY o.fecha_emision DESC, o.codigo DESC
        LIMIT 500`,
      params,
    )
    return filas.map(o => this.conEstado(o))
  }

  /** Órdenes abiertas de un cliente, para el selector del POS */
  async abiertasDeCliente(clienteId: string, contactoClienteId: string) {
    return this.listar(clienteId, { contactoClienteId, estado: EstadoOrdenCliente.ABIERTA })
  }

  async obtener(clienteId: string, id: string) {
    const [orden] = await this.listar(clienteId, { id })
    if (!orden) throw new NotFoundException('Orden no encontrada')
    const ventas = await this.ds.query(
      `SELECT id, nro_venta AS "nroVenta", fecha::text AS fecha, total, monto_pagado AS "montoPagado", estado_venta AS "estadoVenta"
         FROM ${schema}.venta
        WHERE cliente_id = $1 AND orden_compra_id = $2 AND _estado = 'ACTIVO'
        ORDER BY fecha, nro_venta`,
      [clienteId, id],
    )
    return { ...orden, ventas }
  }

  async crear(clienteId: string, dto: CrearOrdenClienteDto, usuarioId: string) {
    this.validarFechas(dto.fechaEmision, dto.fechaEntregaMax)
    const id = await this.ds.transaction(async manager => {
      const contacto = await this.contactoConCodigo(manager, clienteId, dto.contactoClienteId)
      // Correlativo por cliente; el bloqueo evita números repetidos en altas simultáneas
      await manager.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`orden_cliente:${contacto.id}`])
      const [{ max }] = await manager.query(
        `SELECT COALESCE(MAX(correlativo), 0) AS max FROM ${schema}.orden_compra_cliente WHERE cliente_id = $1 AND contacto_cliente_id = $2`,
        [clienteId, contacto.id],
      )
      const correlativo = Number(max) + 1
      const orden = await manager.save(OrdenCompraCliente, manager.create(OrdenCompraCliente, {
        clienteId,
        contactoClienteId: contacto.id,
        correlativo,
        codigo: `ORD-${contacto.codigo}-${String(correlativo).padStart(3, '0')}`,
        nroOrdenCliente: dto.nroOrdenCliente || null,
        fechaEmision: dto.fechaEmision,
        fechaEntregaMax: dto.fechaEntregaMax || null,
        montoReferencial: dto.montoReferencial ?? null,
        observaciones: dto.observaciones || null,
        estadoOrden: EstadoOrdenCliente.ABIERTA,
        estado: Status.ACTIVE, transaccion: Transacccion.CREAR, usuarioCreacion: usuarioId,
      }))
      return orden.id
    })
    return this.obtener(clienteId, id)
  }

  async actualizar(clienteId: string, id: string, dto: ActualizarOrdenClienteDto, usuarioId: string) {
    const orden = await this.buscar(clienteId, id)
    this.validarFechas(dto.fechaEmision ?? orden.fechaEmision, dto.fechaEntregaMax !== undefined ? dto.fechaEntregaMax : orden.fechaEntregaMax)
    if (dto.contactoClienteId && dto.contactoClienteId !== orden.contactoClienteId) {
      throw new BadRequestException('No se puede cambiar el cliente de una orden. Anúlala y crea una nueva para el otro cliente')
    }
    const { contactoClienteId, ...cambios } = dto
    await this.ds.transaction(async manager => {
      Object.assign(orden, cambios, { transaccion: Transacccion.ACTUALIZAR, usuarioModificacion: usuarioId })
      await manager.save(OrdenCompraCliente, orden)
      // Las ventas guardan el N° del cliente para la nota impresa: se mantiene al día
      if (cambios.nroOrdenCliente !== undefined) {
        await manager.query(
          `UPDATE ${schema}.venta SET orden_compra_nro_cliente = $1 WHERE cliente_id = $2 AND orden_compra_id = $3`,
          [orden.nroOrdenCliente || null, clienteId, id],
        )
      }
    })
    return this.obtener(clienteId, id)
  }

  async cambiarEstado(clienteId: string, id: string, estado: string, usuarioId: string) {
    const orden = await this.buscar(clienteId, id)
    if (estado === EstadoOrdenCliente.ANULADA) {
      const ventas = await this.ventasActivas(clienteId, id)
      if (ventas > 0) throw new BadRequestException(`La orden tiene ${ventas} venta(s). Quita la orden de esas ventas o ciérrala en lugar de anularla`)
    }
    Object.assign(orden, { estadoOrden: estado, transaccion: Transacccion.ACTUALIZAR, usuarioModificacion: usuarioId })
    await this.repo.save(orden)
    return this.obtener(clienteId, id)
  }

  async eliminar(clienteId: string, id: string, usuarioId: string) {
    const orden = await this.buscar(clienteId, id)
    const ventas = await this.ventasActivas(clienteId, id, true)
    if (ventas > 0) throw new BadRequestException(`La orden tiene ${ventas} venta(s) asociadas; no se puede eliminar`)
    Object.assign(orden, { estado: Status.ELIMINATE, transaccion: Transacccion.ELIMINAR, usuarioModificacion: usuarioId })
    await this.repo.save(orden)
  }

  // ── Auxiliares ─────────────────────────────────────────────────────────────
  private conEstado(o: any) {
    const vencida = o.estadoOrden === EstadoOrdenCliente.ABIERTA && !!o.fechaEntregaMax && o.fechaEntregaMax < hoy()
    return {
      ...o,
      montoReferencial: o.montoReferencial != null ? Number(o.montoReferencial) : null,
      totalVentas: Number(o.totalVentas || 0),
      totalPagado: Number(o.totalPagado || 0),
      vencida,
    }
  }

  private async buscar(clienteId: string, id: string) {
    const orden = await this.repo.findOne({ where: { id, clienteId, estado: Status.ACTIVE } })
    if (!orden) throw new NotFoundException('Orden no encontrada')
    return orden
  }

  private async contactoConCodigo(manager: EntityManager, clienteId: string, contactoId: string) {
    const contacto = await manager.findOne(ContactoCliente, { where: { id: contactoId, clienteId, estado: Status.ACTIVE } })
    if (!contacto) throw new BadRequestException('Cliente no encontrado')
    if (!contacto.codigo) {
      throw new BadRequestException(`El cliente ${contacto.nombre} no tiene código. Asígnale uno en Contactos → Clientes antes de registrar su orden`)
    }
    return contacto
  }

  private async ventasActivas(clienteId: string, ordenId: string, incluirAnuladas = false): Promise<number> {
    const [{ n }] = await this.ds.query(
      `SELECT COUNT(*)::int AS n FROM ${schema}.venta
        WHERE cliente_id = $1 AND orden_compra_id = $2 AND _estado = 'ACTIVO' ${incluirAnuladas ? '' : "AND estado_venta <> 'ANULADA'"}`,
      [clienteId, ordenId],
    )
    return n
  }

  private validarFechas(emision: string, entrega?: string | null) {
    if (entrega && emision && entrega < emision) {
      throw new BadRequestException('La fecha máxima de entrega no puede ser anterior a la fecha de emisión')
    }
  }
}
