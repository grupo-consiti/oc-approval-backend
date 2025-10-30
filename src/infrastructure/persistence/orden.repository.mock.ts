import { Injectable } from '@nestjs/common';
import { IOrdenRepository } from '../../domain/repositories/iorden.repository';
import { Orden, EstadoOrden } from '../../domain/entities/orden.entity';

@Injectable()
export class OrdenRepositoryMock implements IOrdenRepository {
  private ordenes: Map<string, Orden> = new Map();

  async save(orden: Orden): Promise<Orden> {
    this.ordenes.set(orden.id, orden);
    return orden;
  }

  async findById(id: string): Promise<Orden | null> {
    return this.ordenes.get(id) || null;
  }

  async findByNumeroOrden(numeroOrden: string): Promise<Orden | null> {
    for (const orden of this.ordenes.values()) {
      if (orden.numeroOrden === numeroOrden) {
        return orden;
      }
    }
    return null;
  }

  async findByEstado(estado: EstadoOrden): Promise<Orden[]> {
    return Array.from(this.ordenes.values()).filter((o) => o.estado === estado);
  }

  async findPendientes(): Promise<Orden[]> {
    return this.findByEstado(EstadoOrden.PENDIENTE_APROBACION);
  }

  async findByComprador(comprador: string): Promise<Orden[]> {
    return Array.from(this.ordenes.values()).filter((o) => o.comprador === comprador);
  }

  async findByFiltros(filtros: {
    estado?: EstadoOrden;
    comprador?: string;
    departamento?: string;
    division?: string;
    countryId?: string;
    fechaDesde?: Date;
    fechaHasta?: Date;
  }): Promise<Orden[]> {
    let resultados = Array.from(this.ordenes.values());

    if (filtros.estado) {
      resultados = resultados.filter((o) => o.estado === filtros.estado);
    }
    if (filtros.comprador) {
      resultados = resultados.filter((o) => o.comprador === filtros.comprador);
    }
    if (filtros.departamento) {
      resultados = resultados.filter((o) => o.departamento === filtros.departamento);
    }
    if (filtros.division) {
      resultados = resultados.filter((o) => o.division === filtros.division);
    }
    if (filtros.countryId) {
      resultados = resultados.filter((o) => o.countryId === filtros.countryId);
    }
    if (filtros.fechaDesde) {
      resultados = resultados.filter((o) => o.fechaCreacion >= filtros.fechaDesde!);
    }
    if (filtros.fechaHasta) {
      resultados = resultados.filter((o) => o.fechaCreacion <= filtros.fechaHasta!);
    }

    return resultados;
  }

  async update(orden: Orden): Promise<Orden> {
    this.ordenes.set(orden.id, orden);
    return orden;
  }

  async delete(id: string): Promise<void> {
    this.ordenes.delete(id);
  }

  async count(): Promise<number> {
    return this.ordenes.size;
  }
}
