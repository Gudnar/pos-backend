import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Put, Query, Req, UseGuards } from '@nestjs/common'
import { JwtAuthGuard } from '../../authentication/guards/jwt-auth.guard'
import { RolesGuard } from '../../authentication/guards/roles.guard'
import { Roles } from '../../authentication/decorators/roles.decorator'
import { OrdenesClienteService } from '../service/ordenes-cliente.service'
import { ActualizarOrdenClienteDto, CrearOrdenClienteDto, EstadoOrdenClienteDto } from '../dto/orden-compra-cliente.dto'
import { Messages } from '../../../common/constants/response-messages'

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN_CLIENTE', 'SUPER_ADMIN', 'ENCARGADO', 'CAJERO', 'VENDEDOR')
@Controller('ordenes-cliente')
export class OrdenesClienteController {
  constructor(private readonly svc: OrdenesClienteService) {}

  @Get()
  async listar(
    @Req() req: any,
    @Query('contactoClienteId') contactoClienteId?: string,
    @Query('estado') estado?: string,
    @Query('q') q?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    const datos = await this.svc.listar(req.user.clienteId, { contactoClienteId, estado, q, desde, hasta })
    return { finalizado: true, mensaje: 'OK', datos }
  }

  // Antes de ':id'
  @Get('abiertas/:contactoClienteId')
  async abiertas(@Req() req: any, @Param('contactoClienteId', ParseUUIDPipe) contactoClienteId: string) {
    const datos = await this.svc.abiertasDeCliente(req.user.clienteId, contactoClienteId)
    return { finalizado: true, mensaje: 'OK', datos }
  }

  @Get(':id')
  async obtener(@Req() req: any, @Param('id', ParseUUIDPipe) id: string) {
    const datos = await this.svc.obtener(req.user.clienteId, id)
    return { finalizado: true, mensaje: 'OK', datos }
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async crear(@Req() req: any, @Body() dto: CrearOrdenClienteDto) {
    const datos = await this.svc.crear(req.user.clienteId, dto, req.user.id)
    return { finalizado: true, mensaje: `Orden ${datos.codigo} registrada`, datos }
  }

  @Put(':id')
  async actualizar(@Req() req: any, @Param('id', ParseUUIDPipe) id: string, @Body() dto: ActualizarOrdenClienteDto) {
    const datos = await this.svc.actualizar(req.user.clienteId, id, dto, req.user.id)
    return { finalizado: true, mensaje: Messages.SUCCESS_UPDATE, datos }
  }

  @Patch(':id/estado')
  async estado(@Req() req: any, @Param('id', ParseUUIDPipe) id: string, @Body() dto: EstadoOrdenClienteDto) {
    const datos = await this.svc.cambiarEstado(req.user.clienteId, id, dto.estado, req.user.id)
    return { finalizado: true, mensaje: 'Estado actualizado', datos }
  }

  @Delete(':id')
  async eliminar(@Req() req: any, @Param('id', ParseUUIDPipe) id: string) {
    await this.svc.eliminar(req.user.clienteId, id, req.user.id)
    return { finalizado: true, mensaje: Messages.SUCCESS_DELETE, datos: null }
  }
}
