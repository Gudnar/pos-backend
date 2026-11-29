/// <reference types="multer" />
import { Repository } from 'typeorm';
import { Cliente } from '../../cliente/entity/cliente.entity';
export declare const MAX_TAMANO_LOGO: number;
export declare const VARIANTES_LOGO: readonly ["principal", "oscuro", "isotipo", "isotipoOscuro"];
export type VarianteLogo = typeof VARIANTES_LOGO[number];
export declare const varianteValida: (v?: string) => VarianteLogo;
export declare class LogoEmpresaService {
    private readonly clienteRepo;
    private readonly baseDir;
    constructor(clienteRepo: Repository<Cliente>);
    subir(clienteId: string, file: Express.Multer.File, usuarioId: string, variante?: VarianteLogo): Promise<{
        logoUrl: string;
        variante: VarianteLogo;
    }>;
    quitar(clienteId: string, usuarioId: string, variante?: VarianteLogo): Promise<void>;
    private guardarUrl;
    rutaPublica(clienteId: string, archivo: string): Promise<{
        ruta: string;
        mime: string;
    }>;
    private obtenerCliente;
    private borrarArchivoPropio;
}
