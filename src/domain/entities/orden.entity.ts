export enum EstadoOrden {
  PENDIENTE_APROBACION = 'PENDIENTE_APROBACION',
  APROBADA = 'APROBADA',
  RECHAZADA = 'RECHAZADA',
  EN_PROCESO = 'EN_PROCESO',
}

export enum TipoAprobacion {
  AUTOMATICA = 'AUTOMATICA',
  MANUAL = 'MANUAL',
}

export class Orden {
  id: string;
  numeroOrden: string;
  proveedor: string;
  montoTotal: number;
  moneda: string;
  fechaCreacion: Date;
  comprador: string;
  departamento: string;
  clase: string;
  marca: string;
  division: string;
  countryId: string;
  estado: EstadoOrden;
  tipoAprobacion: TipoAprobacion;
  comentarios?: string;
  jiraTicketId?: string;
  aprobadorId?: string;
  fechaAprobacion?: Date;
  razonRechazo?: string;

  constructor(data: Partial<Orden>) {
    Object.assign(this, data);
    this.estado = data.estado || EstadoOrden.PENDIENTE_APROBACION;
    this.fechaCreacion = data.fechaCreacion || new Date();
  }

  aprobar(aprobadorId: string, comentarios?: string): void {
    if (this.estado !== EstadoOrden.PENDIENTE_APROBACION && this.estado !== EstadoOrden.EN_PROCESO) {
      throw new Error('La orden no puede ser aprobada en su estado actual');
    }
    this.estado = EstadoOrden.APROBADA;
    this.aprobadorId = aprobadorId;
    this.fechaAprobacion = new Date();
    this.comentarios = comentarios;
  }

  rechazar(aprobadorId: string, razonRechazo: string): void {
    if (this.estado !== EstadoOrden.PENDIENTE_APROBACION && this.estado !== EstadoOrden.EN_PROCESO) {
      throw new Error('La orden no puede ser rechazada en su estado actual');
    }
    this.estado = EstadoOrden.RECHAZADA;
    this.aprobadorId = aprobadorId;
    this.razonRechazo = razonRechazo;
    this.fechaAprobacion = new Date();
  }

  marcarEnProceso(): void {
    if (this.estado !== EstadoOrden.PENDIENTE_APROBACION) {
      throw new Error('Solo las órdenes pendientes pueden ser marcadas en proceso');
    }
    this.estado = EstadoOrden.EN_PROCESO;
  }

  asignarTicketJira(ticketId: string): void {
    this.jiraTicketId = ticketId;
  }

  requiereAprobacionManual(): boolean {
    return this.tipoAprobacion === TipoAprobacion.MANUAL;
  }

  estaAprobada(): boolean {
    return this.estado === EstadoOrden.APROBADA;
  }

  estaRechazada(): boolean {
    return this.estado === EstadoOrden.RECHAZADA;
  }

  estaPendiente(): boolean {
    return this.estado === EstadoOrden.PENDIENTE_APROBACION;
  }
}
