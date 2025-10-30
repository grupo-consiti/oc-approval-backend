import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { IOrdenRepository } from '../../domain/repositories/iorden.repository';
import { Orden, EstadoOrden, TipoAprobacion } from '../../domain/entities/orden.entity';
import { OrdenStage } from '../../domain/entities/orden-stage.entity';

@Injectable()
export class OrdenStageRepository implements IOrdenRepository {
  constructor(
    @InjectRepository(OrdenStage)
    private readonly repository: Repository<OrdenStage>,
  ) {}

  async save(orden: Orden): Promise<Orden> {
    const ordenStage = this.mapToOrdenStage(orden);

    // Generar ID desde secuencia de Oracle si no existe
    if (!ordenStage.id) {
      const result = await this.repository.query(
        'SELECT ALS_POAPRV_ORDER_STAGE_SEQ.NEXTVAL AS "nextId" FROM DUAL'
      );
      ordenStage.id = result[0].nextId;
    }

    const saved = await this.repository.save(ordenStage);
    return this.mapToOrden(saved);
  }

  async findById(id: string): Promise<Orden | null> {
    const ordenStage = await this.repository.findOne({
      where: { orderNo: id }
    });

    if (!ordenStage) {
      return null;
    }

    return this.mapToOrden(ordenStage);
  }

  async findAll(): Promise<Orden[]> {
    const ordenes = await this.repository.find({
      order: { createDate: 'DESC' },
    });
    return ordenes.map(o => this.mapToOrden(o));
  }

  async update(orden: Orden): Promise<Orden> {
    const existing = await this.repository.findOne({
      where: { orderNo: orden.numeroOrden }
    });

    if (!existing) {
      throw new Error(`Orden ${orden.numeroOrden} no encontrada`);
    }

    const updated = this.mapToOrdenStage(orden);
    updated.id = existing.id;

    const saved = await this.repository.save(updated);
    return this.mapToOrden(saved);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete({ orderNo: id });
  }

  async findByNumeroOrden(numeroOrden: string): Promise<Orden | null> {
    return this.findById(numeroOrden);
  }

  async findByEstado(estado: EstadoOrden): Promise<Orden[]> {
    const ordenes = await this.repository.find({
      where: { status: this.mapEstadoToDb(estado) },
      order: { createDate: 'DESC' },
    });
    return ordenes.map(o => this.mapToOrden(o));
  }

  async findPendientes(): Promise<Orden[]> {
    return this.findByEstado(EstadoOrden.PENDIENTE_APROBACION);
  }

  async findByComprador(comprador: string): Promise<Orden[]> {
    const ordenes = await this.repository.find({
      where: { buyer: comprador },
      order: { createDate: 'DESC' },
    });
    return ordenes.map(o => this.mapToOrden(o));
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
    const where: any = {};

    if (filtros.estado) {
      where.status = this.mapEstadoToDb(filtros.estado);
    }
    if (filtros.comprador) {
      where.buyer = filtros.comprador;
    }
    if (filtros.departamento) {
      where.dept = filtros.departamento;
    }
    if (filtros.division) {
      where.division = filtros.division;
    }
    if (filtros.countryId) {
      where.originCountryId = filtros.countryId;
    }
    if (filtros.fechaDesde && filtros.fechaHasta) {
      where.createDate = Between(filtros.fechaDesde, filtros.fechaHasta);
    }

    const ordenes = await this.repository.find({
      where,
      order: { createDate: 'DESC' },
    });

    return ordenes.map(o => this.mapToOrden(o));
  }

  async count(): Promise<number> {
    return this.repository.count();
  }

  // Mapeo de entidad de dominio a entidad de persistencia
  private mapToOrdenStage(orden: Orden): OrdenStage {
    return new OrdenStage({
      orderNo: orden.numeroOrden,
      buyer: orden.comprador,
      originCountryId: orden.countryId,
      division: orden.division,
      dept: orden.departamento,
      class: orden.clase,
      brand: orden.marca,
      supplier: orden.proveedor,
      submitDate: orden.fechaCreacion,
      retailValue: orden.montoTotal, // Asumo que montoTotal es el retail
      costValue: orden.montoTotal, // Ajustar si hay campo costo separado
      status: this.mapEstadoToDb(orden.estado),
      approvalType: this.mapTipoAprobacionToDb(orden.tipoAprobacion),
      jiraTicketId: orden.jiraTicketId,
      approvalDate: orden.fechaAprobacion,
      approvalUser: orden.aprobadorId,
      notified: 'N',
      orderType: 'N', // Por defecto 'N' (Normal), ajustar según lógica de negocio
    });
  }

  // Mapeo de entidad de persistencia a entidad de dominio
  private mapToOrden(ordenStage: OrdenStage): Orden {
    return new Orden({
      id: ordenStage.orderNo,
      numeroOrden: ordenStage.orderNo,
      montoTotal: ordenStage.retailValue || 0,
      moneda: 'USD', // Por defecto, ajustar si hay campo en BD
      proveedor: ordenStage.supplier || '',
      comprador: ordenStage.buyer || '',
      departamento: ordenStage.dept || '',
      clase: ordenStage.class || '',
      marca: ordenStage.brand || '',
      division: ordenStage.division || '',
      countryId: ordenStage.originCountryId || '',
      estado: this.mapEstadoFromDb(ordenStage.status),
      tipoAprobacion: this.mapTipoAprobacionFromDb(ordenStage.approvalType || 'MANUAL'),
      jiraTicketId: ordenStage.jiraTicketId,
      aprobadorId: ordenStage.approvalUser,
      fechaCreacion: ordenStage.submitDate || ordenStage.createDate || new Date(),
      fechaAprobacion: ordenStage.approvalDate,
    });
  }

  // Mapeo de estados de dominio a BD
  private mapEstadoToDb(estado: EstadoOrden): string {
    const map: Record<EstadoOrden, string> = {
      [EstadoOrden.PENDIENTE_APROBACION]: 'PENDIENTE_APROBACION',
      [EstadoOrden.EN_PROCESO]: 'EVALUATING',
      [EstadoOrden.APROBADA]: 'APPROVED',
      [EstadoOrden.RECHAZADA]: 'REJECTED',
    };
    return map[estado] || 'PENDING';
  }

  // Mapeo de estados de BD a dominio
  private mapEstadoFromDb(status: string): EstadoOrden {
    const map: Record<string, EstadoOrden> = {
      'PENDING': EstadoOrden.PENDIENTE_APROBACION,
      'PENDIENTE_APROBACION': EstadoOrden.PENDIENTE_APROBACION,
      'EVALUATING': EstadoOrden.EN_PROCESO,
      'PROCESANDO_APROBACION': EstadoOrden.EN_PROCESO,
      'APPROVED': EstadoOrden.APROBADA,
      'AUTO_APPROVED': EstadoOrden.APROBADA,
      'APROBADO_AUTOMATICO': EstadoOrden.APROBADA,
      'APROBADO_MANUAL': EstadoOrden.APROBADA,
      'REJECTED': EstadoOrden.RECHAZADA,
    };
    return map[status] || EstadoOrden.PENDIENTE_APROBACION;
  }

  // Mapeo de tipo aprobación a BD
  private mapTipoAprobacionToDb(tipo: TipoAprobacion): string {
    const map: Record<TipoAprobacion, string> = {
      [TipoAprobacion.AUTOMATICA]: 'AUTOMATIC',
      [TipoAprobacion.MANUAL]: 'MANUAL',
    };
    return map[tipo] || 'MANUAL';
  }

  // Mapeo de tipo aprobación desde BD
  private mapTipoAprobacionFromDb(tipo: string): TipoAprobacion {
    const map: Record<string, TipoAprobacion> = {
      'AUTOMATIC': TipoAprobacion.AUTOMATICA,
      'MANUAL': TipoAprobacion.MANUAL,
    };
    return map[tipo] || TipoAprobacion.MANUAL;
  }
}
