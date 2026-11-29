import { Transform } from 'class-transformer'
import { IsDateString, IsIn, IsNumber, IsOptional, IsString, IsUUID, MaxLength, Min, ValidateIf } from 'class-validator'
import { EstadoOrdenCliente } from '../entity/orden-compra-cliente.entity'

const vacioANull = () => Transform(({ value }) => (typeof value === 'string' && value.trim() === '' ? null : value))
const numONull = () => Transform(({ value }) => (value === '' || value === null || value === undefined ? null : Number(value)))

export class CrearOrdenClienteDto {
  @IsUUID() contactoClienteId: string
  @IsOptional() @vacioANull() @IsString() @MaxLength(60) nroOrdenCliente?: string | null
  @IsDateString() fechaEmision: string
  @IsOptional() @vacioANull() @ValidateIf((_, v) => v !== null) @IsDateString() fechaEntregaMax?: string | null
  @IsOptional() @numONull() @ValidateIf((_, v) => v !== null) @IsNumber() @Min(0) montoReferencial?: number | null
  @IsOptional() @vacioANull() @IsString() observaciones?: string | null
}

export class ActualizarOrdenClienteDto {
  @IsOptional() @IsUUID() contactoClienteId?: string
  @IsOptional() @vacioANull() @IsString() @MaxLength(60) nroOrdenCliente?: string | null
  @IsOptional() @IsDateString() fechaEmision?: string
  @IsOptional() @vacioANull() @ValidateIf((_, v) => v !== null) @IsDateString() fechaEntregaMax?: string | null
  @IsOptional() @numONull() @ValidateIf((_, v) => v !== null) @IsNumber() @Min(0) montoReferencial?: number | null
  @IsOptional() @vacioANull() @IsString() observaciones?: string | null
}

export class EstadoOrdenClienteDto {
  @IsIn(Object.values(EstadoOrdenCliente)) estado: string
}
