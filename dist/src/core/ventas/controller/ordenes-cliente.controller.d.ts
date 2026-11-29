import { OrdenesClienteService } from '../service/ordenes-cliente.service';
import { ActualizarOrdenClienteDto, CrearOrdenClienteDto, EstadoOrdenClienteDto } from '../dto/orden-compra-cliente.dto';
export declare class OrdenesClienteController {
    private readonly svc;
    constructor(svc: OrdenesClienteService);
    listar(req: any, contactoClienteId?: string, estado?: string, q?: string, desde?: string, hasta?: string): Promise<{
        finalizado: boolean;
        mensaje: string;
        datos: any;
    }>;
    abiertas(req: any, contactoClienteId: string): Promise<{
        finalizado: boolean;
        mensaje: string;
        datos: any;
    }>;
    obtener(req: any, id: string): Promise<{
        finalizado: boolean;
        mensaje: string;
        datos: any;
    }>;
    crear(req: any, dto: CrearOrdenClienteDto): Promise<{
        finalizado: boolean;
        mensaje: string;
        datos: any;
    }>;
    actualizar(req: any, id: string, dto: ActualizarOrdenClienteDto): Promise<{
        finalizado: boolean;
        mensaje: string;
        datos: any;
    }>;
    estado(req: any, id: string, dto: EstadoOrdenClienteDto): Promise<{
        finalizado: boolean;
        mensaje: string;
        datos: any;
    }>;
    eliminar(req: any, id: string): Promise<{
        finalizado: boolean;
        mensaje: string;
        datos: null;
    }>;
}
