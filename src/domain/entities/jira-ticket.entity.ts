export enum EstadoTicket {
  ABIERTO = 'ABIERTO',
  EN_PROGRESO = 'EN_PROGRESO',
  RESUELTO = 'RESUELTO',
  CERRADO = 'CERRADO',
}

export enum PrioridadTicket {
  BAJA = 'BAJA',
  MEDIA = 'MEDIA',
  ALTA = 'ALTA',
  CRITICA = 'CRITICA',
}

export class JiraTicket {
  id: string;
  ticketKey: string;
  ordenId: string;
  numeroOrden: string;
  resumen: string;
  descripcion: string;
  prioridad: PrioridadTicket;
  estado: EstadoTicket;
  asignadoA?: string;
  reportadoPor: string;
  fechaCreacion: Date;
  fechaActualizacion: Date;
  urlTicket: string;
  comentarios: string[];
  etiquetas: string[];

  constructor(data: Partial<JiraTicket>) {
    Object.assign(this, data);
    this.estado = data.estado || EstadoTicket.ABIERTO;
    this.prioridad = data.prioridad || PrioridadTicket.MEDIA;
    this.fechaCreacion = data.fechaCreacion || new Date();
    this.fechaActualizacion = data.fechaActualizacion || new Date();
    this.comentarios = data.comentarios || [];
    this.etiquetas = data.etiquetas || [];
  }

  actualizarEstado(nuevoEstado: EstadoTicket): void {
    this.estado = nuevoEstado;
    this.fechaActualizacion = new Date();
  }

  asignar(usuario: string): void {
    this.asignadoA = usuario;
    this.fechaActualizacion = new Date();
  }

  agregarComentario(comentario: string): void {
    this.comentarios.push(comentario);
    this.fechaActualizacion = new Date();
  }

  cambiarPrioridad(nuevaPrioridad: PrioridadTicket): void {
    this.prioridad = nuevaPrioridad;
    this.fechaActualizacion = new Date();
  }

  agregarEtiqueta(etiqueta: string): void {
    if (!this.etiquetas.includes(etiqueta)) {
      this.etiquetas.push(etiqueta);
      this.fechaActualizacion = new Date();
    }
  }

  estaAbierto(): boolean {
    return this.estado === EstadoTicket.ABIERTO;
  }

  estaResuelto(): boolean {
    return this.estado === EstadoTicket.RESUELTO || this.estado === EstadoTicket.CERRADO;
  }
}
