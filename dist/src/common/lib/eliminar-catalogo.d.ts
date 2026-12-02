import { EntityManager } from 'typeorm';
export declare function eliminarProductosDeSubcategorias(manager: EntityManager, clienteId: string, subcategoriaIds: string[], usuarioId: string): Promise<number>;
