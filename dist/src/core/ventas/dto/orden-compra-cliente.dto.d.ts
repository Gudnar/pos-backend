export declare class CrearOrdenClienteDto {
    contactoClienteId: string;
    nroOrdenCliente?: string | null;
    fechaEmision: string;
    fechaEntregaMax?: string | null;
    montoReferencial?: number | null;
    observaciones?: string | null;
}
export declare class ActualizarOrdenClienteDto {
    contactoClienteId?: string;
    nroOrdenCliente?: string | null;
    fechaEmision?: string;
    fechaEntregaMax?: string | null;
    montoReferencial?: number | null;
    observaciones?: string | null;
}
export declare class EstadoOrdenClienteDto {
    estado: string;
}
