import { IsString, IsNotEmpty, IsOptional, IsIn, MaxLength, Matches, ValidateIf } from 'class-validator'
import { Transform } from 'class-transformer'

const normCodigo = ({ value }) => {
  if (value === undefined) return undefined
  const v = String(value ?? '').trim().toUpperCase()
  return v === '' ? null : v
}

export class CreateContactoClienteDto {
  @IsOptional() @Transform(normCodigo) @ValidateIf((_, v) => v !== null)
  @IsString() @Matches(/^[A-Z0-9]{2,8}$/, { message: 'El código debe tener de 2 a 8 letras o números, sin espacios' })
  codigo?: string | null

  @IsString() @IsNotEmpty() @MaxLength(200)
  nombre: string

  @IsOptional() @IsString() @MaxLength(200)
  empresa?: string

  @IsOptional() @IsString() @MaxLength(100)
  grupo?: string

  @IsOptional() @IsString() @MaxLength(300)
  direccion?: string

  @IsOptional() @IsString() @MaxLength(300)
  web?: string

  @IsOptional() @IsString()
  notas?: string

  @IsOptional() @IsIn(['activo', 'inactivo'])
  estado?: string
}

export class UpdateContactoClienteDto {
  @IsOptional() @Transform(normCodigo) @ValidateIf((_, v) => v !== null)
  @IsString() @Matches(/^[A-Z0-9]{2,8}$/, { message: 'El código debe tener de 2 a 8 letras o números, sin espacios' })
  codigo?: string | null

  @IsOptional() @IsString() @MaxLength(200)
  nombre?: string

  @IsOptional() @IsString() @MaxLength(200)
  empresa?: string

  @IsOptional() @IsString() @MaxLength(100)
  grupo?: string

  @IsOptional() @IsString() @MaxLength(300)
  direccion?: string

  @IsOptional() @IsString() @MaxLength(300)
  web?: string

  @IsOptional() @IsString()
  notas?: string

  @IsOptional() @IsIn(['activo', 'inactivo'])
  estado?: string
}
