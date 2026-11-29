import { AuditoriaEntity } from '../../../common/entity/auditoria.entity';
export declare const EstadoOrdenCliente: {
    ABIERTA: string;
    CERRADA: string;
    ANULADA: string;
};
export declare class OrdenCompraCliente extends AuditoriaEntity {
    id: string;
    clienteId: string;
    contactoClienteId: string;
    correlativo: number;
    codigo: string;
    nroOrdenCliente?: string | null;
    fechaEmision: string;
    fechaEntregaMax?: string | null;
    montoReferencial?: number | null;
    observaciones?: string | null;
    estadoOrden: string;
    constructor(data?: Partial<OrdenCompraCliente>);
}
