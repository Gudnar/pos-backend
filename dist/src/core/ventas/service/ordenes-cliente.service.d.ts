import { DataSource, EntityManager, Repository } from 'typeorm';
import { OrdenCompraCliente } from '../entity/orden-compra-cliente.entity';
import { ActualizarOrdenClienteDto, CrearOrdenClienteDto } from '../dto/orden-compra-cliente.dto';
export declare class OrdenesClienteService {
    private readonly repo;
    private readonly ds;
    constructor(repo: Repository<OrdenCompraCliente>, ds: DataSource);
    static datosParaVenta(manager: EntityManager, clienteId: string, ordenId: string | null | undefined, contactoClienteId: string | null | undefined): Promise<{
        ordenCompraId: string | null;
        ordenCompraCodigo: string | null;
        ordenCompraNroCliente: string | null;
    }>;
    listar(clienteId: string, f: {
        id?: string;
        contactoClienteId?: string;
        estado?: string;
        q?: string;
        desde?: string;
        hasta?: string;
    }): Promise<any>;
    abiertasDeCliente(clienteId: string, contactoClienteId: string): Promise<any>;
    obtener(clienteId: string, id: string): Promise<any>;
    crear(clienteId: string, dto: CrearOrdenClienteDto, usuarioId: string): Promise<any>;
    actualizar(clienteId: string, id: string, dto: ActualizarOrdenClienteDto, usuarioId: string): Promise<any>;
    cambiarEstado(clienteId: string, id: string, estado: string, usuarioId: string): Promise<any>;
    eliminar(clienteId: string, id: string, usuarioId: string): Promise<void>;
    private conEstado;
    private buscar;
    private contactoConCodigo;
    private ventasActivas;
    private validarFechas;
}
