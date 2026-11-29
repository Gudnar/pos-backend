import { DataSource, Repository } from 'typeorm';
import { Venta } from '../entity/venta.entity';
import { DetalleVenta } from '../entity/detalle-venta.entity';
import { Lote } from '../../lotes/entity/lote.entity';
import { MovimientoStock } from '../../movimientos-stock/entity/movimiento-stock.entity';
import { Producto } from '../../productos/entity/producto.entity';
import { CajaSesion } from '../../caja/entity/caja-sesion.entity';
import { IngresosService } from '../../ingresos/service/ingresos.service';
import { CrearVentaDto, AnularVentaDto, VentaPosDto } from '../dto/venta.dto';
type OpcionesVenta = {
    fecha?: string;
    estadoVenta?: string;
    montoPagado?: number;
    cambio?: number | null;
    montoEfectivoCaja?: number;
    nitCi?: string;
    telefonoCliente?: string;
    pagos?: {
        metodoPago: string;
        monto: number;
        referencia?: string;
        fuenteId?: string;
    }[];
    cotizacionId?: string;
    ordenCompraId?: string;
};
export declare class VentasService {
    private readonly ventaRepo;
    private readonly detalleRepo;
    private readonly loteRepo;
    private readonly movRepo;
    private readonly productoRepo;
    private readonly sesionRepo;
    private readonly ingresosService;
    private readonly dataSource;
    constructor(ventaRepo: Repository<Venta>, detalleRepo: Repository<DetalleVenta>, loteRepo: Repository<Lote>, movRepo: Repository<MovimientoStock>, productoRepo: Repository<Producto>, sesionRepo: Repository<CajaSesion>, ingresosService: IngresosService, dataSource: DataSource);
    listar(clienteId: string, sucursalId?: string, fechaDesde?: string, fechaHasta?: string, estadoVenta?: string, nombreCliente?: string, conSaldo?: boolean, ordenCompra?: string): Promise<Venta[]>;
    obtener(clienteId: string, id: string): Promise<any>;
    crear(clienteId: string, dto: CrearVentaDto, usuarioId: string, opciones?: OpcionesVenta): Promise<Venta>;
    registrarDesdePOS(clienteId: string, dto: VentaPosDto, usuarioId: string, conCobro: boolean): Promise<Venta>;
    fuentesCobro(clienteId: string): Promise<any[]>;
    private validarFuentesCobro;
    anular(clienteId: string, id: string, dto: AnularVentaDto, usuarioModificacion: string): Promise<Venta>;
    private _ordenPicking;
}
export {};
