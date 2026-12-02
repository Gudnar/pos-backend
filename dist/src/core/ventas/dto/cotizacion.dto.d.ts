import { DetalleVentaDto } from './venta.dto';
export declare class DetalleCotizacionDto extends DetalleVentaDto {
    procedencia?: string;
    fabrica?: string;
}
export declare class CrearCotizacionDto {
    sucursalId: string;
    fecha?: string;
    validoHasta?: string;
    tipoPrecio?: string;
    contactoClienteId?: string;
    nombreCliente?: string;
    nitCi?: string;
    telefonoCliente?: string;
    observaciones?: string;
    tipoVenta?: string;
    formaEntrega?: string;
    tiempoEntrega?: string;
    formaPago?: string;
    fuenteId?: string;
    detalles: DetalleCotizacionDto[];
}
export declare class AnularCotizacionDto {
    motivo?: string;
}
