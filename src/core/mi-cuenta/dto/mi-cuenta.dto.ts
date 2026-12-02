import { IsString, IsOptional, IsEmail, MinLength, MaxLength, IsArray, IsIn, IsObject, IsBoolean, ValidateNested } from 'class-validator'
import { Transform, Type } from 'class-transformer'

// Los formularios envían '' en campos opcionales vacíos: se guardan como null
const vacioANull = () => Transform(({ value }) => (value === '' ? null : value))

export class DatosDocumentoDto {
  @IsOptional() @IsString() @MaxLength(200) direccion?: string
  @IsOptional() @IsString() @MaxLength(150) redSocial?: string
  @IsOptional() @IsString() @MaxLength(150) bancoTitular?: string
  @IsOptional() @IsString() @MaxLength(100) bancoNombre?: string
  @IsOptional() @IsString() @MaxLength(150) bancoCuenta?: string
  // Cotizaciones: condiciones por defecto y firma («Muy Atte.»)
  @IsOptional() @IsString() @MaxLength(150) cotTipoVenta?: string
  @IsOptional() @IsString() @MaxLength(300) cotFormaEntrega?: string
  @IsOptional() @IsString() @MaxLength(300) cotTiempoEntrega?: string
  @IsOptional() @IsString() @MaxLength(500) cotFormaPago?: string
  @IsOptional() @IsString() @MaxLength(500) cotFirmaEmpresas?: string
}

export class UpdateMiCuentaDto {
  @IsOptional() @IsString() nombre?: string
  @IsOptional() @IsString() logoUrl?: string
  @IsOptional() @IsEmail() correoContacto?: string
  @IsOptional() @IsString() telefono?: string
  @IsOptional() @IsArray() diasAtencion?: string[]
  @IsOptional() @IsString() horaInicioAtencion?: string
  @IsOptional() @IsString() horaFinAtencion?: string
  @IsOptional() @IsArray() servicios?: string[]
  @IsOptional() @IsArray() horarios?: { dia: string; franjas: { inicio: string; fin: string }[] }[]
  /** Datos que salen en los documentos impresos: dirección, red social y cuenta bancaria */
  @IsOptional() @ValidateNested() @Type(() => DatosDocumentoDto) documentos?: DatosDocumentoDto
}

export class CreateUsuarioClienteDto {
  @IsString() usuario: string
  @IsString() @MinLength(6) contrasena: string
  @IsString() nombres: string
  @IsOptional() @IsString() apellidos?: string
  @vacioANull() @IsOptional() @IsEmail() correoElectronico?: string | null
  @IsOptional() @IsIn(['ADMIN_CLIENTE', 'COLABORADOR']) rol?: string
  @vacioANull() @IsOptional() @IsString() rolClienteId?: string | null
}

export class UpdateUsuarioClienteDto {
  @IsOptional() @IsString() nombres?: string
  @IsOptional() @IsString() apellidos?: string
  @vacioANull() @IsOptional() @IsEmail() correoElectronico?: string | null
  @IsOptional() @IsIn(['ADMIN_CLIENTE', 'COLABORADOR']) rol?: string
  @IsOptional() @IsString() @MinLength(6) contrasena?: string
  @vacioANull() @IsOptional() @IsString() rolClienteId?: string | null
}

export class CreateRolClienteDto {
  @IsString() nombre: string
  @IsOptional() @IsString() descripcion?: string
  @IsOptional() @IsObject() permisos?: Record<string, Record<string, boolean>>
}

export class UpdateRolClienteDto {
  @IsOptional() @IsString() nombre?: string
  @IsOptional() @IsString() descripcion?: string
  @IsOptional() @IsObject() permisos?: Record<string, Record<string, boolean>>
}
