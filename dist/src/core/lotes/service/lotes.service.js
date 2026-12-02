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
exports.LotesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const lote_entity_1 = require("../entity/lote.entity");
const movimiento_stock_entity_1 = require("../../movimientos-stock/entity/movimiento-stock.entity");
const producto_entity_1 = require("../../productos/entity/producto.entity");
const constants_1 = require("../../../common/constants");
const response_messages_1 = require("../../../common/constants/response-messages");
let LotesService = class LotesService {
    constructor(loteRepo, movRepo, productoRepo, ds) {
        this.loteRepo = loteRepo;
        this.movRepo = movRepo;
        this.productoRepo = productoRepo;
        this.ds = ds;
    }
    async stockResumen(clienteId, sucursalId) {
        const where = { clienteId, estadoLote: lote_entity_1.EstadoLote.ACTIVO, estado: constants_1.Status.ACTIVE };
        if (sucursalId)
            where.sucursalId = sucursalId;
        const lotes = await this.loteRepo.find({ where });
        if (!lotes.length)
            return [];
        const stockMap = new Map();
        for (const lote of lotes) {
            const key = `${lote.productoId}|${lote.sucursalId}`;
            if (!stockMap.has(key)) {
                stockMap.set(key, {
                    productoId: lote.productoId,
                    sucursalId: lote.sucursalId,
                    lotes: [],
                    proximoVencimiento: null,
                });
            }
            const entry = stockMap.get(key);
            entry.lotes.push(lote);
            if (!entry.proximoVencimiento || (lote.fechaVencimiento && lote.fechaVencimiento < entry.proximoVencimiento)) {
                entry.proximoVencimiento = lote.fechaVencimiento || null;
            }
        }
        const loteIds = lotes.map(l => l.id);
        let movimientos = [];
        if (loteIds.length > 0) {
            movimientos = await this.movRepo.find({
                where: { clienteId, loteId: (0, typeorm_2.In)(loteIds), estado: constants_1.Status.ACTIVE },
                order: { fechaCreacion: 'ASC' },
            });
        }
        const rows = [];
        for (const [key, entry] of stockMap.entries()) {
            let stockTotal = 0;
            for (const lote of entry.lotes) {
                const movimientosDelLote = movimientos.filter(m => m.loteId === lote.id);
                if (movimientosDelLote.length > 0) {
                    const ultimoMovimiento = movimientosDelLote[movimientosDelLote.length - 1];
                    stockTotal += Number(ultimoMovimiento.cantidadPosterior);
                }
                else {
                    stockTotal += Number(lote.cantidadActual);
                }
            }
            rows.push({
                productoId: entry.productoId,
                sucursalId: entry.sucursalId,
                stockTotal,
                nroLotes: entry.lotes.length,
                proximoVencimiento: entry.proximoVencimiento,
            });
        }
        if (!rows.length)
            return [];
        const productoIds = rows.map(r => r.productoId);
        const productos = await this.productoRepo
            .createQueryBuilder('p')
            .where('p.id IN (:...ids) AND p._estado = :est', { ids: productoIds, est: constants_1.Status.ACTIVE })
            .getMany();
        const prodMap = new Map(productos.map(p => [p.id, p]));
        const subcategoriaIds = [...new Set(productos.map(p => p.subcategoriaId).filter(Boolean))];
        let subMap = new Map();
        let catMap = new Map();
        if (subcategoriaIds.length) {
            const schema = process.env.DB_SCHEMA || 'public';
            const subs = await this.productoRepo.manager.query(`SELECT id, nombre, categoria_id AS "categoriaId" FROM ${schema}.subcategoria_producto WHERE id = ANY($1)`, [subcategoriaIds]);
            subMap = new Map(subs.map(s => [s.id, { nombre: s.nombre, categoriaId: s.categoriaId }]));
            const categoriaIds = [...new Set(subs.map(s => s.categoriaId).filter(Boolean))];
            if (categoriaIds.length) {
                const cats = await this.productoRepo.manager.query(`SELECT id, nombre FROM ${schema}.categoria_producto WHERE id = ANY($1)`, [categoriaIds]);
                catMap = new Map(cats.map(c => [c.id, c.nombre]));
            }
        }
        return rows.map(r => {
            const prod = prodMap.get(r.productoId);
            const sub = subMap.get(prod?.subcategoriaId);
            return {
                productoId: r.productoId,
                sucursalId: r.sucursalId,
                nombre: prod?.nombre || '',
                categoriaNombre: sub ? (catMap.get(sub.categoriaId) || '') : '',
                subcategoriaNombre: sub?.nombre || '',
                codigo: prod?.codigoTienda || prod?.codigoBarras || '',
                requiereLote: prod?.requiereLote || false,
                metodoPicking: prod?.metodoPicking || 'FEFO',
                unidadNombre: '',
                stockTotal: Number(r.stockTotal) || 0,
                nroLotes: Number(r.nroLotes),
                proximoVencimiento: r.proximoVencimiento || null,
            };
        });
    }
    async listarPorProducto(clienteId, sucursalId, productoId) {
        const where = { clienteId, productoId, estado: constants_1.Status.ACTIVE };
        if (sucursalId)
            where.sucursalId = sucursalId;
        return this.loteRepo.find({ where, order: { fechaVencimiento: 'ASC', fechaIngreso: 'ASC' } });
    }
    async obtener(clienteId, id) {
        const l = await this.loteRepo.findOne({ where: { id, clienteId, estado: constants_1.Status.ACTIVE } });
        if (!l)
            throw new common_1.NotFoundException(response_messages_1.Messages.NOT_FOUND);
        return l;
    }
    async obtenerMovimientos(loteId) {
        return this.movRepo.find({
            where: { loteId, estado: constants_1.Status.ACTIVE },
            order: { fechaCreacion: 'ASC' },
        });
    }
    async actualizarPrecios(clienteId, id, precioVentaSF, precioVentaCF) {
        const lote = await this.obtener(clienteId, id);
        if (precioVentaSF)
            lote.precioVentaSF = precioVentaSF;
        if (precioVentaCF)
            lote.precioVentaCF = precioVentaCF;
        return this.loteRepo.save(lote);
    }
    async trazabilidad(clienteId, id) {
        const lote = await this.obtener(clienteId, id);
        const movimientos = await this.movRepo.find({
            where: { clienteId, loteId: id, estado: constants_1.Status.ACTIVE },
            order: { fechaCreacion: 'ASC' },
        });
        return { lote, movimientos };
    }
    async ingresar(clienteId, dto, usuarioId) {
        const producto = await this.productoRepo.findOne({
            where: { id: dto.productoId, clienteId, estado: constants_1.Status.ACTIVE },
        });
        if (!producto)
            throw new common_1.NotFoundException('Producto no encontrado');
        const hoy = new Date().toISOString().split('T')[0];
        const loteInterno = `L-${Date.now()}`;
        const lote = await this.loteRepo.save(this.loteRepo.create({
            clienteId,
            sucursalId: dto.sucursalId,
            productoId: dto.productoId,
            nroLote: dto.nroLote,
            nroSerie: dto.nroSerie,
            loteInterno,
            fechaFabricacion: dto.fechaFabricacion,
            fechaVencimiento: dto.fechaVencimiento || null,
            fechaVencimientoGarantia: dto.fechaVencimientoGarantia || null,
            fechaIngreso: hoy,
            proveedorId: dto.proveedorId,
            nroFacturaProveedor: dto.nroFacturaProveedor,
            nroPedidoCompra: dto.nroPedidoCompra,
            nroRemision: dto.nroRemision,
            paisOrigen: dto.paisOrigen,
            certificadoCalidad: dto.certificadoCalidad,
            cantidadInicial: dto.cantidad,
            cantidadActual: dto.cantidad,
            unidadId: dto.unidadId,
            notas: dto.notas,
            estadoLote: lote_entity_1.EstadoLote.ACTIVO,
            estado: constants_1.Status.ACTIVE,
            transaccion: constants_1.Transacccion.CREAR,
            usuarioCreacion: usuarioId,
        }));
        await this.movRepo.save(this.movRepo.create({
            clienteId,
            sucursalId: dto.sucursalId,
            productoId: dto.productoId,
            loteId: lote.id,
            unidadId: dto.unidadId,
            tipo: movimiento_stock_entity_1.TipoMovimiento.INGRESO,
            cantidad: dto.cantidad,
            cantidadAnterior: 0,
            cantidadPosterior: dto.cantidad,
            referenciaDocumento: dto.referenciaDocumento,
            tipoDocumento: 'INGRESO',
            usuarioId,
            estado: constants_1.Status.ACTIVE,
            transaccion: constants_1.Transacccion.CREAR,
            usuarioCreacion: usuarioId,
        }));
        return lote;
    }
    async cambiarEstado(clienteId, id, dto, usuarioModificacion) {
        const lote = await this.obtener(clienteId, id);
        Object.assign(lote, {
            estadoLote: dto.estadoLote,
            motivoCuarentena: dto.motivoCuarentena || null,
            transaccion: constants_1.Transacccion.ACTUALIZAR,
            usuarioModificacion,
        });
        return this.loteRepo.save(lote);
    }
    async listarTodos(clienteId, opts) {
        const schema = process.env.DB_SCHEMA || 'public';
        const params = [clienteId, constants_1.Status.ACTIVE];
        let idx = 3;
        const conds = [];
        if (opts.sucursalId) {
            conds.push(`l.sucursal_id = $${idx++}`);
            params.push(opts.sucursalId);
        }
        if (opts.estadoLote) {
            conds.push(`l.estado_lote = $${idx++}`);
            params.push(opts.estadoLote);
        }
        if (opts.search) {
            conds.push(`(p.nombre ILIKE $${idx} OR l.nro_lote ILIKE $${idx} OR l.lote_interno ILIKE $${idx})`);
            params.push(`%${opts.search}%`);
            idx++;
        }
        const where = conds.length ? ' AND ' + conds.join(' AND ') : '';
        const sql = `
      SELECT l.id, l.nro_lote AS "nroLote", l.lote_interno AS "loteInterno",
             l.fecha_ingreso AS "fechaIngreso", l.fecha_vencimiento AS "fechaVencimiento",
             l.cantidad_inicial AS "cantidadInicial", l.cantidad_actual AS "cantidadActual",
             l.estado_lote AS "estadoLote", l.sucursal_id AS "sucursalId", l.producto_id AS "productoId",
             p.nombre AS "productoNombre", p.codigo_tienda AS "codigo",
             l.notas
      FROM ${schema}.lote l
      LEFT JOIN ${schema}.producto p ON p.id = l.producto_id
      WHERE l.cliente_id = $1 AND l._estado = $2
      ${where}
      ORDER BY l._fecha_creacion DESC
      LIMIT 500`;
        return this.ds.query(sql, params);
    }
    async lotesParaPOS(clienteId, productoId, sucursalId) {
        const schema = process.env.DB_SCHEMA || 'public';
        const params = [clienteId, productoId, constants_1.Status.ACTIVE, lote_entity_1.EstadoLote.ACTIVO];
        let sucursalCond = '';
        if (sucursalId) {
            sucursalCond = `AND l.sucursal_id = $5`;
            params.push(sucursalId);
        }
        const sql = `
      SELECT l.id, l.nro_lote AS "nroLote", l.lote_interno AS "loteInterno",
             l.fecha_ingreso::text AS "fechaIngreso", l._fecha_creacion AS "fechaCreacion", p.metodo_picking AS "metodoPicking",
             l.cantidad_actual AS "stock", l.fecha_vencimiento AS "fechaVencimiento",
             l.precio_venta_sf AS "precioVentaSF", l.precio_venta_cf AS "precioVentaCF",
             COALESCE(pr.nombre, prc.nombre) AS "proveedor",
             COALESCE(NULLIF(pr.pais, ''), NULLIF(prc.pais, ''), NULLIF(l.pais_origen, '')) AS "procedencia",
             COALESCE(NULLIF(pr.empresa, ''), pr.nombre, NULLIF(prc.empresa, ''), prc.nombre) AS "fabrica",
             COALESCE(
               (CASE WHEN COALESCE(c.moneda, 'BS') <> 'BS' AND COALESCE(c.tipo_cambio, 0) > 0
                     THEN cd.precio_unitario * c.tipo_cambio ELSE cd.precio_unitario END),
               (SELECT it.costo_total_unitario FROM ${schema}.logistica_item_orden it
                JOIN ${schema}.logistica_orden_importacion o ON o.id = it.orden_importacion_id
                WHERE o.cliente_id = l.cliente_id AND o.numero = l.nro_lote AND it.producto_id = l.producto_id
                ORDER BY it.costo_total_unitario DESC NULLS LAST LIMIT 1),
               (SELECT pp.precio FROM ${schema}.precio_producto pp
                WHERE pp.producto_id = l.producto_id AND pp.tipo = 'COMPRA' AND pp.activo = true AND pp._estado = $3
                ORDER BY pp._fecha_creacion DESC LIMIT 1)
             ) AS "costoUnitario"
      FROM ${schema}.lote l
      JOIN ${schema}.producto p ON p.id = l.producto_id
      LEFT JOIN ${schema}.proveedor pr ON pr.id = l.proveedor_id
      LEFT JOIN LATERAL (
        SELECT d.precio_unitario, d.moneda, d.compra_id FROM ${schema}.compra_detalle d
        WHERE d.lote_id = l.id ORDER BY d._fecha_creacion DESC LIMIT 1
      ) cd ON true
      LEFT JOIN ${schema}.compra c ON c.id = cd.compra_id
      LEFT JOIN ${schema}.proveedor prc ON prc.id = c.proveedor_id
      WHERE l.cliente_id = $1 AND l.producto_id = $2 AND l._estado = $3 AND l.estado_lote = $4
        AND l.cantidad_actual > 0
      ${sucursalCond}
      ORDER BY l.fecha_vencimiento ASC NULLS LAST, l.fecha_ingreso ASC, l._fecha_creacion ASC`;
        const rows = await this.ds.query(sql, params);
        const metodo = rows[0]?.metodoPicking;
        if (metodo === 'FIFO' || metodo === 'LIFO') {
            const dir = metodo === 'FIFO' ? 1 : -1;
            rows.sort((a, b) => dir * (a.fechaIngreso.localeCompare(b.fechaIngreso) || new Date(a.fechaCreacion).getTime() - new Date(b.fechaCreacion).getTime()));
        }
        const num = (v) => (v == null ? null : Number(v));
        return rows.map(({ fechaCreacion, metodoPicking, ...r }) => ({
            ...r,
            stock: Number(r.stock),
            precioVentaSF: num(r.precioVentaSF),
            precioVentaCF: num(r.precioVentaCF),
            costoUnitario: num(r.costoUnitario),
        }));
    }
    async reporteGeneral(clienteId, opts) {
        const schema = process.env.DB_SCHEMA || 'public';
        const params = [clienteId, constants_1.Status.ACTIVE, lote_entity_1.EstadoLote.ACTIVO];
        let sucursalCond = '';
        if (opts.sucursalId) {
            sucursalCond = `AND l.sucursal_id = $4`;
            params.push(opts.sucursalId);
        }
        const sql = `
      SELECT l.producto_id AS "productoId", l.sucursal_id AS "sucursalId",
             p.nombre AS "productoNombre", p.codigo_tienda AS "codigo",
             (SELECT pp.precio FROM ${schema}.precio_producto pp
              WHERE pp.producto_id = l.producto_id AND pp.tipo = 'COMPRA' AND pp.activo = true AND pp._estado = $2
              ORDER BY pp._fecha_creacion DESC LIMIT 1) AS "precioCosto",
             SUM(l.cantidad_actual) AS "stockTotal",
             COUNT(l.id) AS "nroLotes",
             MIN(l.fecha_vencimiento) AS "proximoVencimiento"
      FROM ${schema}.lote l
      LEFT JOIN ${schema}.producto p ON p.id = l.producto_id
      WHERE l.cliente_id = $1 AND l._estado = $2 AND l.estado_lote = $3
      ${sucursalCond}
      GROUP BY l.producto_id, l.sucursal_id, p.nombre, p.codigo_tienda
      ORDER BY p.nombre ASC`;
        return this.ds.query(sql, params);
    }
    async historialPrecios(clienteId, opts) {
        const schema = process.env.DB_SCHEMA || 'public';
        const params = [clienteId, constants_1.Status.ACTIVE];
        let prodCond = '';
        if (opts.productoId) {
            prodCond = `AND pp.producto_id = $3`;
            params.push(opts.productoId);
        }
        const sql = `
      SELECT pp.id, pp.tipo, pp.precio, pp.moneda, pp.fecha_vigencia AS "fechaVigencia",
             pp.fecha_fin AS "fechaFin", pp.activo, pp._fecha_creacion AS "fechaCreacion",
             pp.producto_id AS "productoId",
             p.nombre AS "productoNombre", p.codigo_tienda AS "codigo"
      FROM ${schema}.precio_producto pp
      LEFT JOIN ${schema}.producto p ON p.id = pp.producto_id
      WHERE pp.cliente_id = $1 AND pp._estado = $2
      ${prodCond}
      ORDER BY pp._fecha_creacion DESC
      LIMIT 300`;
        return this.ds.query(sql, params);
    }
    async marcarVencidos() {
        const hoy = new Date().toISOString().split('T')[0];
        await this.loteRepo
            .createQueryBuilder()
            .update(lote_entity_1.Lote)
            .set({ estadoLote: lote_entity_1.EstadoLote.VENCIDO })
            .where('fecha_vencimiento IS NOT NULL AND fecha_vencimiento < :hoy AND estado_lote = :activo AND _estado = :dbEstado', { hoy, activo: lote_entity_1.EstadoLote.ACTIVO, dbEstado: constants_1.Status.ACTIVE })
            .execute();
    }
    async proximosAVencer(clienteId, sucursalId) {
        const qb = this.loteRepo
            .createQueryBuilder('l')
            .innerJoin(producto_entity_1.Producto, 'p', 'p.id = l.producto_id')
            .select([
            'l.id AS "loteId"', 'l.nro_lote AS "nroLote"', 'l.fecha_vencimiento AS "fechaVencimiento"',
            'l.cantidad_actual AS "cantidadActual"', 'l.sucursal_id AS "sucursalId"',
            'l.producto_id AS "productoId"',
            'p.nombre AS "productoNombre"',
            `(l.fecha_vencimiento::date - CURRENT_DATE) AS "diasRestantes"`,
        ])
            .where(`l.cliente_id = :clienteId AND l.estado_lote = :activo AND l._estado = :dbEstado
         AND l.fecha_vencimiento IS NOT NULL
         AND l.fecha_vencimiento::date <= (CURRENT_DATE + (p.alerta_vencimiento_dias || ' days')::interval)`, { clienteId, activo: lote_entity_1.EstadoLote.ACTIVO, dbEstado: constants_1.Status.ACTIVE })
            .orderBy('"diasRestantes"', 'ASC');
        if (sucursalId)
            qb.andWhere('l.sucursal_id = :sucursalId', { sucursalId });
        return qb.getRawMany();
    }
};
LotesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(lote_entity_1.Lote)),
    __param(1, (0, typeorm_1.InjectRepository)(movimiento_stock_entity_1.MovimientoStock)),
    __param(2, (0, typeorm_1.InjectRepository)(producto_entity_1.Producto)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], LotesService);
exports.LotesService = LotesService;
//# sourceMappingURL=lotes.service.js.map