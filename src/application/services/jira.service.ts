import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Orden } from '../../domain/entities/orden.entity';
import { JiraTicket, PrioridadTicket, EstadoTicket } from '../../domain/entities/jira-ticket.entity';
import { JiraRestClient } from '../../infrastructure/external/jira-rest.client';
import { CrearTicketJiraRequestDto, CrearTicketJiraResponseDto, PrioridadJira } from '../dto/jira-ticket.dto';

@Injectable()
export class JiraService {
  constructor(
    private readonly jiraRestClient: JiraRestClient,
    private readonly configService: ConfigService,
  ) {}

  async crearTicketParaOrden(orden: Orden, razon: string): Promise<JiraTicket> {
    // TODO: Implementar lógica completa de creación de ticket
    // Por ahora, esta es una implementación básica esqueleto

    const resumen = `Aprobación OC ${orden.numeroOrden} - ${orden.proveedor}`;
    const descripcion = this.generarDescripcionTicket(orden, razon);

    const request: CrearTicketJiraRequestDto = {
      resumen,
      descripcion,
      proyecto: this.configService.get<string>('JIRA_PROJECT_KEY', 'XSP'),
      tipoIssue: 'Task',
      prioridad: this.determinarPrioridad(orden),
      etiquetas: ['orden-compra', 'aprobacion', orden.countryId],
    };

    // TODO: Llamar al cliente REST de Jira
    const response = await this.jiraRestClient.crearTicket(request);

    // Crear entidad JiraTicket
    const ticket = new JiraTicket({
      id: this.generateTicketId(),
      ticketKey: response.ticketKey,
      ordenId: orden.id,
      numeroOrden: orden.numeroOrden,
      resumen,
      descripcion,
      prioridad: this.mapPrioridadFromJira(request.prioridad),
      estado: EstadoTicket.ABIERTO,
      reportadoPor: orden.comprador,
      urlTicket: response.urlTicket,
      etiquetas: request.etiquetas || [],
    });

    // TODO: Guardar ticket en repositorio
    return ticket;
  }

  async actualizarEstadoTicket(ticketKey: string, nuevoEstado: string): Promise<void> {
    // TODO: Implementar actualización de estado
    await this.jiraRestClient.actualizarTicket(ticketKey, { estado: nuevoEstado });
  }

  async agregarComentarioTicket(ticketKey: string, comentario: string): Promise<void> {
    // TODO: Implementar agregar comentario
    await this.jiraRestClient.actualizarTicket(ticketKey, { comentario });
  }

  async obtenerTicketPorKey(ticketKey: string): Promise<any> {
    // TODO: Implementar obtención de ticket
    return this.jiraRestClient.obtenerTicket(ticketKey);
  }

  private generarDescripcionTicket(orden: Orden, razon: string): string {
    return `
*Solicitud de Aprobación de Orden de Compra*

*Razón:* ${razon}

*Detalles de la Orden:*
- Número de Orden: ${orden.numeroOrden}
- Proveedor: ${orden.proveedor}
- Monto Total: ${orden.montoTotal} ${orden.moneda}
- Comprador: ${orden.comprador}
- Departamento: ${orden.departamento}
- Clase: ${orden.clase}
- Marca: ${orden.marca}
- División: ${orden.division}
- País: ${orden.countryId}

*Comentarios:* ${orden.comentarios || 'N/A'}

Por favor, revisar y aprobar o rechazar esta orden de compra.
    `.trim();
  }

  private determinarPrioridad(orden: Orden): PrioridadJira {
    // TODO: Implementar lógica de prioridad basada en monto y otras reglas
    if (orden.montoTotal > 100000) {
      return PrioridadJira.ALTA;
    } else if (orden.montoTotal >= 50000) {
      return PrioridadJira.MEDIA;
    }
    return PrioridadJira.BAJA;
  }

  private mapPrioridadFromJira(prioridadJira: any): PrioridadTicket {
    switch (prioridadJira) {
      case 'Highest':
        return PrioridadTicket.CRITICA;
      case 'High':
        return PrioridadTicket.ALTA;
      case 'Medium':
        return PrioridadTicket.MEDIA;
      case 'Low':
        return PrioridadTicket.BAJA;
      default:
        return PrioridadTicket.MEDIA;
    }
  }

  private generateTicketId(): string {
    return `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Procesa webhooks de Jira para actualizar el estado de las órdenes
   * @param payload - Payload del webhook de Jira
   * @returns Resultado del procesamiento
   */
  async procesarWebhookJira(payload: any): Promise<any> {
    // Extraer información del webhook (soporta formato simplificado y completo)
    const ticketKey = payload.ticketKey || payload.issue?.key;
    const nuevoEstado = payload.nuevoEstado || payload.issue?.fields?.status?.name;
    const numeroOrden = payload.numeroOrden || payload.issue?.fields?.customfield_10000;
    const usuarioAprobador = payload.usuarioAprobador || payload.user?.displayName || payload.issue?.fields?.assignee?.displayName;
    const comentario = payload.comentario;

    if (!ticketKey) {
      throw new Error('No se proporcionó el ticket key en el webhook');
    }

    // Mapear estado de Jira a acciones en el sistema
    const estadosAprobados = ['Done', 'Aprobado', 'Approved', 'Resolved', 'Cerrado'];
    const estadosRechazados = ['Rechazado', 'Rejected', 'Declined', 'Cancelled'];

    // TODO: Buscar la orden asociada al ticket en el repositorio
    // Por ahora, retornamos una respuesta de ejemplo

    let accion = 'pendiente';
    if (estadosAprobados.some(e => nuevoEstado?.toLowerCase().includes(e.toLowerCase()))) {
      accion = 'aprobado';
      // TODO: Actualizar orden a estado APROBADA
      // await this.ordenRepository.aprobar(ordenId, usuarioAprobador, comentario);
    } else if (estadosRechazados.some(e => nuevoEstado?.toLowerCase().includes(e.toLowerCase()))) {
      accion = 'rechazado';
      // TODO: Actualizar orden a estado RECHAZADA
      // await this.ordenRepository.rechazar(ordenId, usuarioAprobador, comentario);
    }

    return {
      ticketKey,
      nuevoEstado,
      numeroOrden,
      accion,
      usuarioAprobador,
      mensaje: `Webhook procesado: Orden ${accion} por ${usuarioAprobador || 'sistema'}`,
      timestamp: new Date().toISOString(),
    };
  }
}
