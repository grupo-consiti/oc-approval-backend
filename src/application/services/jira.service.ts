import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Orden } from '../../domain/entities/orden.entity';
import { JiraTicket, PrioridadTicket, EstadoTicket } from '../../domain/entities/jira-ticket.entity';
import { JiraRestClient } from '../../infrastructure/external/jira-rest.client';
import { CrearTicketJiraRequestDto, CrearTicketJiraResponseDto } from '../dto/jira-ticket.dto';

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

  private determinarPrioridad(orden: Orden): any {
    // TODO: Implementar lógica de prioridad basada en monto y otras reglas
    if (orden.montoTotal > 100000) {
      return 'High';
    } else if (orden.montoTotal > 50000) {
      return 'Medium';
    }
    return 'Low';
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

  // TODO: Implementar webhook handler para recibir notificaciones de Jira
  // async procesarWebhookJira(payload: any): Promise<void> {}
}
