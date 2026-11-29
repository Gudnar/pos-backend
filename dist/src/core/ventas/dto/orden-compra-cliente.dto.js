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
exports.EstadoOrdenClienteDto = exports.ActualizarOrdenClienteDto = exports.CrearOrdenClienteDto = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const orden_compra_cliente_entity_1 = require("../entity/orden-compra-cliente.entity");
const vacioANull = () => (0, class_transformer_1.Transform)(({ value }) => (typeof value === 'string' && value.trim() === '' ? null : value));
const numONull = () => (0, class_transformer_1.Transform)(({ value }) => (value === '' || value === null || value === undefined ? null : Number(value)));
class CrearOrdenClienteDto {
}
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CrearOrdenClienteDto.prototype, "contactoClienteId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    vacioANull(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(60),
    __metadata("design:type", Object)
], CrearOrdenClienteDto.prototype, "nroOrdenCliente", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CrearOrdenClienteDto.prototype, "fechaEmision", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    vacioANull(),
    (0, class_validator_1.ValidateIf)((_, v) => v !== null),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", Object)
], CrearOrdenClienteDto.prototype, "fechaEntregaMax", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    numONull(),
    (0, class_validator_1.ValidateIf)((_, v) => v !== null),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Object)
], CrearOrdenClienteDto.prototype, "montoReferencial", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    vacioANull(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", Object)
], CrearOrdenClienteDto.prototype, "observaciones", void 0);
exports.CrearOrdenClienteDto = CrearOrdenClienteDto;
class ActualizarOrdenClienteDto {
}
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], ActualizarOrdenClienteDto.prototype, "contactoClienteId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    vacioANull(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(60),
    __metadata("design:type", Object)
], ActualizarOrdenClienteDto.prototype, "nroOrdenCliente", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], ActualizarOrdenClienteDto.prototype, "fechaEmision", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    vacioANull(),
    (0, class_validator_1.ValidateIf)((_, v) => v !== null),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", Object)
], ActualizarOrdenClienteDto.prototype, "fechaEntregaMax", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    numONull(),
    (0, class_validator_1.ValidateIf)((_, v) => v !== null),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Object)
], ActualizarOrdenClienteDto.prototype, "montoReferencial", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    vacioANull(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", Object)
], ActualizarOrdenClienteDto.prototype, "observaciones", void 0);
exports.ActualizarOrdenClienteDto = ActualizarOrdenClienteDto;
class EstadoOrdenClienteDto {
}
__decorate([
    (0, class_validator_1.IsIn)(Object.values(orden_compra_cliente_entity_1.EstadoOrdenCliente)),
    __metadata("design:type", String)
], EstadoOrdenClienteDto.prototype, "estado", void 0);
exports.EstadoOrdenClienteDto = EstadoOrdenClienteDto;
//# sourceMappingURL=orden-compra-cliente.dto.js.map