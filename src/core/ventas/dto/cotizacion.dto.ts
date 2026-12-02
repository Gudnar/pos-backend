import { Type, Transform } from 'class-transformer'
import { ArrayMinSize, IsArray, IsDateString, IsIn, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength, ValidateNested } from 'class-validator'
import { DetalleVentaDto } from './venta.dto'

export class DetalleCotizacionDto extends DetalleVentaDto {
  @IsOptional() @IsString() @MaxLength(150)
  procedencia?: string

  @IsOptional() @IsString() @MaxLength(150)
  fabrica?: string
}

export class CrearCotizacionDto {
  @IsUUID() @IsNotEmpty()
  sucursalId: string

  @IsOptional() @Transform(({ value }) => value || undefined) @IsDateString()
  fecha?: string

  @IsOptional() @Transform(({ value }) => value || undefined) @IsDateString()
  validoHasta?: string

  @IsOptional() @IsIn(['SF', 'CF', 'OFERTA'])
  tipoPrecio?: string

  @IsOptional() @Transform(({ value }) => value || undefined) @IsUUID()
  contactoClienteId?: string

  @IsOptional() @IsString()
  nombreCliente?: string

  @IsOptional() @IsString()
  nitCi?: string

  @IsOptional() @IsString()
  telefonoCliente?: string

  @IsOptional() @IsString()
  observaciones?: string

  // Condiciones comerciales; si no se envían se toman las de Mi Cuenta
  @IsOptional() @IsString() @MaxLength(150)
  tipoVenta?: string

  @IsOptional() @IsString() @MaxLength(300)
  formaEntrega?: string

  @IsOptional() @IsString() @MaxLength(300)
  tiempoEntrega?: string

  @IsOptional() @IsString()
  formaPago?: string

  // Cuenta (fuente de fondos) que se imprime en la forma de pago; sin ella, los datos bancarios de Mi Cuenta
  @IsOptional() @Transform(({ value }) => value || undefined) @IsUUID()
  fuenteId?: string

  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => DetalleCotizacionDto)
  detalles: DetalleCotizacionDto[]
}

export class AnularCotizacionDto {
  @IsOptional() @IsString()
  motivo?: string
}
