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
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdenCompraCliente = exports.EstadoOrdenCliente = void 0;
const typeorm_1 = require("typeorm");
const auditoria_entity_1 = require("../../../common/entity/auditoria.entity");
exports.EstadoOrdenCliente = {
    ABIERTA: 'ABIERTA',
    CERRADA: 'CERRADA',
    ANULADA: 'ANULADA',
};
let OrdenCompraCliente = class OrdenCompraCliente extends auditoria_entity_1.AuditoriaEntity {
    constructor(data) {
        super(data);
        if (data)
            Object.assign(this, data);
    }
};
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], OrdenCompraCliente.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cliente_id', type: 'bigint' }),
    __metadata("design:type", String)
], OrdenCompraCliente.prototype, "clienteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'contacto_cliente_id', type: 'uuid' }),
    __metadata("design:type", String)
], OrdenCompraCliente.prototype, "contactoClienteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'correlativo', type: 'int' }),
    __metadata("design:type", Number)
], OrdenCompraCliente.prototype, "correlativo", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'codigo', length: 30 }),
    __metadata("design:type", String)
], OrdenCompraCliente.prototype, "codigo", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'nro_orden_cliente', type: 'varchar', length: 60, nullable: true }),
    __metadata("design:type", Object)
], OrdenCompraCliente.prototype, "nroOrdenCliente", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'fecha_emision', type: 'date' }),
    __metadata("design:type", String)
], OrdenCompraCliente.prototype, "fechaEmision", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'fecha_entrega_max', type: 'date', nullable: true }),
    __metadata("design:type", Object)
], OrdenCompraCliente.prototype, "fechaEntregaMax", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'monto_referencial', type: 'decimal', precision: 14, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], OrdenCompraCliente.prototype, "montoReferencial", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'observaciones', type: 'text', nullable: true }),
    __metadata("design:type", Object)
], OrdenCompraCliente.prototype, "observaciones", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'estado_orden', length: 20, default: exports.EstadoOrdenCliente.ABIERTA }),
    __metadata("design:type", String)
], OrdenCompraCliente.prototype, "estadoOrden", void 0);
OrdenCompraCliente = __decorate([
    (0, typeorm_1.Entity)({ name: 'orden_compra_cliente', schema: process.env.DB_SCHEMA || 'public' }),
    (0, typeorm_1.Index)(['clienteId', 'contactoClienteId']),
    __metadata("design:paramtypes", [Object])
], OrdenCompraCliente);
exports.OrdenCompraCliente = OrdenCompraCliente;
//# sourceMappingURL=orden-compra-cliente.entity.js.map