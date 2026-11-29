"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdenesClienteService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const orden_compra_cliente_entity_1 = require("../entity/orden-compra-cliente.entity");
const contacto_cliente_entity_1 = require("../../contactos-clientes/entity/contacto-cliente.entity");
const constants_1 = require("../../../common/constants");
const schema = process.env.DB_SCHEMA || 'public';
const hoy = () => new Date().toISOString().slice(0, 10);
let OrdenesClienteService = class OrdenesClienteService {
    constructor(repo, ds) {
        this.repo = repo;
        this.ds = ds;
    }
    static async datosParaVenta(manager, clienteId, ordenId, contactoClienteId) {
        if (!ordenId)
            return { ordenCompraId: null, ordenCompraCodigo: null, ordenCompraNroCliente: null };
        const orden = await manager.findOne(orden_compra_cliente_entity_1.OrdenCompraCliente, { where: { id: ordenId, clienteId, estado: constants_1.Status.ACTIVE } });
        if (!orden)
            throw new common_1.BadRequestException('La orden de compra no existe');
        if (orden.contactoClienteId !== contactoClienteId) {
            throw new common_1.BadRequestException(`La orden ${orden.codigo} pertenece a otro cliente`);
        }
        if (orden.estadoOrden !== orden_compra_cliente_entity_1.EstadoOrdenCliente.ABIERTA) {
            throw new common_1.BadRequestException(`La orden ${orden.codigo} está ${orden.estadoOrden.toLowerCase()}`);
        }
        return { ordenCompraId: orden.id, ordenCompraCodigo: orden.codigo, ordenCompraNroCliente: orden.nroOrdenCliente || null };
    }
    async listar(clienteId, f) {
        const params = [clienteId, constants_1.Status.ACTIVE];
        const where = ['o.cliente_id = $1', 'o._estado = $2'];
        if (f.id) {
            params.push(f.id);
            where.push(`o.id = $${params.length}`);
        }
        if (f.contactoClienteId) {
            params.push(f.contactoClienteId);
            where.push(`o.contacto_cliente_id = $${params.length}`);
        }
        if (f.estado === 'VENCIDA') {
            params.push(orden_compra_cliente_entity_1.EstadoOrdenCliente.ABIERTA, hoy());
            where.push(`o.estado_orden = $${params.length - 1} AND o.fecha_entrega_max < $${params.length}`);
        }
        else if (f.estado) {
            params.push(f.estado);
            where.push(`o.estado_orden = $${params.length}`);
        }
        if (f.desde) {
            params.push(f.desde);
            where.push(`o.fecha_emision >= $${params.length}`);
        }
        if (f.hasta) {
            params.push(f.hasta);
            where.push(`o.fecha_emision <= $${params.length}`);
        }
        if (f.q && f.q.trim()) {
            params.push(`%${f.q.trim()}%`);
            const n = params.length;
            where.push(`(o.codigo ILIKE $${n} OR o.nro_orden_cliente ILIKE $${n} OR c.nombre ILIKE $${n} OR c.codigo ILIKE $${n})`);
        }
        const filas = await this.ds.query(`SELECT o.id, o.codigo, o.correlativo, o.nro_orden_cliente AS "nroOrdenCliente",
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
        LIMIT 500`, params);
        return filas.map(o => this.conEstado(o));
    }
    async abiertasDeCliente(clienteId, contactoClienteId) {
        return this.listar(clienteId, { contactoClienteId, estado: orden_compra_cliente_entity_1.EstadoOrdenCliente.ABIERTA });
    }
    async obtener(clienteId, id) {
        const [orden] = await this.listar(clienteId, { id });
        if (!orden)
            throw new common_1.NotFoundException('Orden no encontrada');
        const ventas = await this.ds.query(`SELECT id, nro_venta AS "nroVenta", fecha::text AS fecha, total, monto_pagado AS "montoPagado", estado_venta AS "estadoVenta"
         FROM ${schema}.venta
        WHERE cliente_id = $1 AND orden_compra_id = $2 AND _estado = 'ACTIVO'
        ORDER BY fecha, nro_venta`, [clienteId, id]);
        return { ...orden, ventas };
    }
    async crear(clienteId, dto, usuarioId) {
        this.validarFechas(dto.fechaEmision, dto.fechaEntregaMax);
        const id = await this.ds.transaction(async (manager) => {
            const contacto = await this.contactoConCodigo(manager, clienteId, dto.contactoClienteId);
            await manager.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`orden_cliente:${contacto.id}`]);
            const [{ max }] = await manager.query(`SELECT COALESCE(MAX(correlativo), 0) AS max FROM ${schema}.orden_compra_cliente WHERE cliente_id = $1 AND contacto_cliente_id = $2`, [clienteId, contacto.id]);
            const correlativo = Number(max) + 1;
            const orden = await manager.save(orden_compra_cliente_entity_1.OrdenCompraCliente, manager.create(orden_compra_cliente_entity_1.OrdenCompraCliente, {
                clienteId,
                contactoClienteId: contacto.id,
                correlativo,
                codigo: `ORD-${contacto.codigo}-${String(correlativo).padStart(3, '0')}`,
                nroOrdenCliente: dto.nroOrdenCliente || null,
                fechaEmision: dto.fechaEmision,
                fechaEntregaMax: dto.fechaEntregaMax || null,
                montoReferencial: dto.montoReferencial ?? null,
                observaciones: dto.observaciones || null,
                estadoOrden: orden_compra_cliente_entity_1.EstadoOrdenCliente.ABIERTA,
                estado: constants_1.Status.ACTIVE, transaccion: constants_1.Transacccion.CREAR, usuarioCreacion: usuarioId,
            }));
            return orden.id;
        });
        return this.obtener(clienteId, id);
    }
    async actualizar(clienteId, id, dto, usuarioId) {
        const orden = await this.buscar(clienteId, id);
        this.validarFechas(dto.fechaEmision ?? orden.fechaEmision, dto.fechaEntregaMax !== undefined ? dto.fechaEntregaMax : orden.fechaEntregaMax);
        if (dto.contactoClienteId && dto.contactoClienteId !== orden.contactoClienteId) {
            throw new common_1.BadRequestException('No se puede cambiar el cliente de una orden. Anúlala y crea una nueva para el otro cliente');
        }
        const { contactoClienteId, ...cambios } = dto;
        await this.ds.transaction(async (manager) => {
            Object.assign(orden, cambios, { transaccion: constants_1.Transacccion.ACTUALIZAR, usuarioModificacion: usuarioId });
            await manager.save(orden_compra_cliente_entity_1.OrdenCompraCliente, orden);
            if (cambios.nroOrdenCliente !== undefined) {
                await manager.query(`UPDATE ${schema}.venta SET orden_compra_nro_cliente = $1 WHERE cliente_id = $2 AND orden_compra_id = $3`, [orden.nroOrdenCliente || null, clienteId, id]);
            }
        });
        return this.obtener(clienteId, id);
    }
    async cambiarEstado(clienteId, id, estado, usuarioId) {
        const orden = await this.buscar(clienteId, id);
        if (estado === orden_compra_cliente_entity_1.EstadoOrdenCliente.ANULADA) {
            const ventas = await this.ventasActivas(clienteId, id);
            if (ventas > 0)
                throw new common_1.BadRequestException(`La orden tiene ${ventas} venta(s). Quita la orden de esas ventas o ciérrala en lugar de anularla`);
        }
        Object.assign(orden, { estadoOrden: estado, transaccion: constants_1.Transacccion.ACTUALIZAR, usuarioModificacion: usuarioId });
        await this.repo.save(orden);
        return this.obtener(clienteId, id);
    }
    async eliminar(clienteId, id, usuarioId) {
        const orden = await this.buscar(clienteId, id);
        const ventas = await this.ventasActivas(clienteId, id, true);
        if (ventas > 0)
            throw new common_1.BadRequestException(`La orden tiene ${ventas} venta(s) asociadas; no se puede eliminar`);
        Object.assign(orden, { estado: constants_1.Status.ELIMINATE, transaccion: constants_1.Transacccion.ELIMINAR, usuarioModificacion: usuarioId });
        await this.repo.save(orden);
    }
    conEstado(o) {
        const vencida = o.estadoOrden === orden_compra_cliente_entity_1.EstadoOrdenCliente.ABIERTA && !!o.fechaEntregaMax && o.fechaEntregaMax < hoy();
        return {
            ...o,
            montoReferencial: o.montoReferencial != null ? Number(o.montoReferencial) : null,
            totalVentas: Number(o.totalVentas || 0),
            totalPagado: Number(o.totalPagado || 0),
            vencida,
        };
    }
    async buscar(clienteId, id) {
        const orden = await this.repo.findOne({ where: { id, clienteId, estado: constants_1.Status.ACTIVE } });
        if (!orden)
            throw new common_1.NotFoundException('Orden no encontrada');
        return orden;
    }
    async contactoConCodigo(manager, clienteId, contactoId) {
        const contacto = await manager.findOne(contacto_cliente_entity_1.ContactoCliente, { where: { id: contactoId, clienteId, estado: constants_1.Status.ACTIVE } });
        if (!contacto)
            throw new common_1.BadRequestException('Cliente no encontrado');
        if (!contacto.codigo) {
            throw new common_1.BadRequestException(`El cliente ${contacto.nombre} no tiene código. Asígnale uno en Contactos → Clientes antes de registrar su orden`);
        }
        return contacto;
    }
    async ventasActivas(clienteId, ordenId, incluirAnuladas = false) {
        const [{ n }] = await this.ds.query(`SELECT COUNT(*)::int AS n FROM ${schema}.venta
        WHERE cliente_id = $1 AND orden_compra_id = $2 AND _estado = 'ACTIVO' ${incluirAnuladas ? '' : "AND estado_venta <> 'ANULADA'"}`, [clienteId, ordenId]);
        return n;
    }
    validarFechas(emision, entrega) {
        if (entrega && emision && entrega < emision) {
            throw new common_1.BadRequestException('La fecha máxima de entrega no puede ser anterior a la fecha de emisión');
        }
    }
};
OrdenesClienteService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(orden_compra_cliente_entity_1.OrdenCompraCliente)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.DataSource])
], OrdenesClienteService);
exports.OrdenesClienteService = OrdenesClienteService;
//# sourceMappingURL=ordenes-cliente.service.js.map