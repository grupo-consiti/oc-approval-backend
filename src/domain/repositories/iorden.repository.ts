import { Orden, EstadoOrden } from '../entities/orden.entity';

export interface IOrdenRepository {
  save(orden: Orden): Promise<Orden>;
  findById(id: string): Promise<Orden | null>;
  findByNumeroOrden(numeroOrden: string): Promise<Orden | null>;
  findByEstado(estado: EstadoOrden): Promise<Orden[]>;
  findPendientes(): Promise<Orden[]>;
  findByComprador(comprador: string): Promise<Orden[]>;
  findByFiltros(filtros: {
    estado?: EstadoOrden;
    comprador?: string;
    departamento?: string;
    division?: string;
    countryId?: string;
    fechaDesde?: Date;
    fechaHasta?: Date;
  }): Promise<Orden[]>;
  update(orden: Orden): Promise<Orden>;
  delete(id: string): Promise<void>;
  count(): Promise<number>;
}
