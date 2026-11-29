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
exports.OrdenesClienteController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../authentication/guards/jwt-auth.guard");
const roles_guard_1 = require("../../authentication/guards/roles.guard");
const roles_decorator_1 = require("../../authentication/decorators/roles.decorator");
const ordenes_cliente_service_1 = require("../service/ordenes-cliente.service");
const orden_compra_cliente_dto_1 = require("../dto/orden-compra-cliente.dto");
const response_messages_1 = require("../../../common/constants/response-messages");
let OrdenesClienteController = class OrdenesClienteController {
    constructor(svc) {
        this.svc = svc;
    }
    async listar(req, contactoClienteId, estado, q, desde, hasta) {
        const datos = await this.svc.listar(req.user.clienteId, { contactoClienteId, estado, q, desde, hasta });
        return { finalizado: true, mensaje: 'OK', datos };
    }
    async abiertas(req, contactoClienteId) {
        const datos = await this.svc.abiertasDeCliente(req.user.clienteId, contactoClienteId);
        return { finalizado: true, mensaje: 'OK', datos };
    }
    async obtener(req, id) {
        const datos = await this.svc.obtener(req.user.clienteId, id);
        return { finalizado: true, mensaje: 'OK', datos };
    }
    async crear(req, dto) {
        const datos = await this.svc.crear(req.user.clienteId, dto, req.user.id);
        return { finalizado: true, mensaje: `Orden ${datos.codigo} registrada`, datos };
    }
    async actualizar(req, id, dto) {
        const datos = await this.svc.actualizar(req.user.clienteId, id, dto, req.user.id);
        return { finalizado: true, mensaje: response_messages_1.Messages.SUCCESS_UPDATE, datos };
    }
    async estado(req, id, dto) {
        const datos = await this.svc.cambiarEstado(req.user.clienteId, id, dto.estado, req.user.id);
        return { finalizado: true, mensaje: 'Estado actualizado', datos };
    }
    async eliminar(req, id) {
        await this.svc.eliminar(req.user.clienteId, id, req.user.id);
        return { finalizado: true, mensaje: response_messages_1.Messages.SUCCESS_DELETE, datos: null };
    }
};
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('contactoClienteId')),
    __param(2, (0, common_1.Query)('estado')),
    __param(3, (0, common_1.Query)('q')),
    __param(4, (0, common_1.Query)('desde')),
    __param(5, (0, common_1.Query)('hasta')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], OrdenesClienteController.prototype, "listar", null);
__decorate([
    (0, common_1.Get)('abiertas/:contactoClienteId'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('contactoClienteId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], OrdenesClienteController.prototype, "abiertas", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], OrdenesClienteController.prototype, "obtener", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, orden_compra_cliente_dto_1.CrearOrdenClienteDto]),
    __metadata("design:returntype", Promise)
], OrdenesClienteController.prototype, "crear", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, orden_compra_cliente_dto_1.ActualizarOrdenClienteDto]),
    __metadata("design:returntype", Promise)
], OrdenesClienteController.prototype, "actualizar", null);
__decorate([
    (0, common_1.Patch)(':id/estado'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, orden_compra_cliente_dto_1.EstadoOrdenClienteDto]),
    __metadata("design:returntype", Promise)
], OrdenesClienteController.prototype, "estado", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], OrdenesClienteController.prototype, "eliminar", null);
OrdenesClienteController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('ADMIN_CLIENTE', 'SUPER_ADMIN', 'ENCARGADO', 'CAJERO', 'VENDEDOR'),
    (0, common_1.Controller)('ordenes-cliente'),
    __metadata("design:paramtypes", [ordenes_cliente_service_1.OrdenesClienteService])
], OrdenesClienteController);
exports.OrdenesClienteController = OrdenesClienteController;
//# sourceMappingURL=ordenes-cliente.controller.js.map