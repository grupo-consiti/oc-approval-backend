import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { CrearTicketJiraRequestDto, CrearTicketJiraResponseDto } from '../../application/dto/jira-ticket.dto';

@Injectable()
export class JiraRestClient {
  private readonly logger = new Logger(JiraRestClient.name);
  private readonly client: AxiosInstance;
  private readonly baseUrl: string;
  private readonly email: string;
  private readonly apiToken: string;

  constructor(private readonly configService: ConfigService) {
    this.baseUrl = this.configService.get<string>('JIRA_BASE_URL', 'https://catcocr.atlassian.net');
    this.email = this.configService.get<string>('JIRA_EMAIL', '');
    this.apiToken = this.configService.get<string>('JIRA_API_TOKEN', '');

    this.client = axios.create({
      baseURL: `${this.baseUrl}/rest/api/3`,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      auth: {
        username: this.email,
        password: this.apiToken,
      },
    });
  }

  async crearTicket(request: CrearTicketJiraRequestDto): Promise<CrearTicketJiraResponseDto> {
    try {
      this.logger.log('========================================');
      this.logger.log('INICIANDO CREACIÓN DE TICKET EN JIRA');
      this.logger.log('========================================');
      this.logger.log(`📝 Resumen del ticket: ${request.resumen}`);
      this.logger.log(`🏷️  Proyecto: ${request.proyecto}`);
      this.logger.log(`📋 Tipo de Issue: ${request.tipoIssue}`);
      this.logger.log(`⚡ Prioridad: ${request.prioridad || 'Medium'}`);

      const payload = {
        fields: {
          project: {
            key: request.proyecto,
          },
          summary: request.resumen,
          description: {
            type: 'doc',
            version: 1,
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: request.descripcion,
                  },
                ],
              },
            ],
          },
          issuetype: {
            name: request.tipoIssue,
          },
          priority: {
            name: request.prioridad || 'Medium',
          },
          labels: request.etiquetas || [],
        },
      };

      if (request.asignadoA) {
        payload.fields['assignee'] = {
          accountId: request.asignadoA,
        };
        this.logger.log(`👤 Asignado a: ${request.asignadoA}`);
      }

      this.logger.log('📤 PAYLOAD ENVIADO A JIRA:');
      this.logger.log(JSON.stringify(payload, null, 2));
      this.logger.log(`🔗 URL Base: ${this.baseUrl}/rest/api/3`);
      this.logger.log(`📧 Email autenticación: ${this.email}`);
      this.logger.log(`🔑 Token configurado: ${this.apiToken ? 'SÍ (***' + this.apiToken.slice(-8) + ')' : 'NO'}`);

      this.logger.log('🚀 Enviando request a Jira...');
      const response = await this.client.post('/issue', payload);

      this.logger.log('✅ RESPUESTA DE JIRA:');
      this.logger.log(JSON.stringify(response.data, null, 2));
      this.logger.log('========================================');

      const result = {
        success: true,
        ticketId: response.data.id,
        ticketKey: response.data.key,
        urlTicket: `${this.baseUrl}/browse/${response.data.key}`,
        message: 'Ticket creado exitosamente en Jira',
      };

      this.logger.log('✅ TICKET CREADO EXITOSAMENTE:');
      this.logger.log(`  🎫 ID: ${result.ticketId}`);
      this.logger.log(`  🔑 Key: ${result.ticketKey}`);
      this.logger.log(`  🔗 URL: ${result.urlTicket}`);
      this.logger.log('========================================');

      return result;
    } catch (error) {
      this.logger.error('========================================');
      this.logger.error('❌ ERROR AL CREAR TICKET EN JIRA');
      this.logger.error('========================================');
      this.logger.error(`Mensaje: ${error.message}`);

      if (error.response) {
        this.logger.error(`Status: ${error.response.status}`);
        this.logger.error(`Status Text: ${error.response.statusText}`);
        this.logger.error('Respuesta completa:');
        this.logger.error(JSON.stringify(error.response.data, null, 2));
      }

      this.logger.error('Stack trace:', error.stack);
      this.logger.error('========================================');

      throw new Error(`Error al crear ticket en Jira: ${error.message}`);
    }
  }

  async obtenerTicket(ticketKey: string): Promise<any> {
    try {
      // TODO: Implementar llamada real a Jira REST API
      this.logger.log(`Obteniendo ticket de Jira: ${ticketKey}`);

      if (this.isDevMode()) {
        return this.mockObtenerTicket(ticketKey);
      }

      const response = await this.client.get(`/issue/${ticketKey}`);
      return response.data;
    } catch (error) {
      this.logger.error(`Error al obtener ticket de Jira: ${error.message}`, error.stack);

      if (this.isDevMode()) {
        return this.mockObtenerTicket(ticketKey);
      }

      throw new Error(`Error al obtener ticket de Jira: ${error.message}`);
    }
  }

  async actualizarTicket(ticketKey: string, updates: any): Promise<void> {
    try {
      // TODO: Implementar llamada real a Jira REST API
      this.logger.log(`Actualizando ticket en Jira: ${ticketKey}`);

      if (this.isDevMode()) {
        this.logger.log('Modo desarrollo: Simulando actualización de ticket');
        return;
      }

      const payload: any = { fields: {} };

      if (updates.estado) {
        // Para cambiar estado necesitamos usar transiciones
        await this.transicionarTicket(ticketKey, updates.estado);
      }

      if (updates.asignadoA) {
        payload.fields.assignee = { accountId: updates.asignadoA };
      }

      if (updates.prioridad) {
        payload.fields.priority = { name: updates.prioridad };
      }

      if (Object.keys(payload.fields).length > 0) {
        await this.client.put(`/issue/${ticketKey}`, payload);
      }

      if (updates.comentario) {
        await this.agregarComentario(ticketKey, updates.comentario);
      }
    } catch (error) {
      this.logger.error(`Error al actualizar ticket en Jira: ${error.message}`, error.stack);
      throw new Error(`Error al actualizar ticket en Jira: ${error.message}`);
    }
  }

  async agregarComentario(ticketKey: string, comentario: string): Promise<void> {
    try {
      // TODO: Implementar llamada real a Jira REST API
      this.logger.log(`Agregando comentario a ticket en Jira: ${ticketKey}`);

      if (this.isDevMode()) {
        this.logger.log('Modo desarrollo: Simulando agregar comentario');
        return;
      }

      const payload = {
        body: {
          type: 'doc',
          version: 1,
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: comentario,
                },
              ],
            },
          ],
        },
      };

      await this.client.post(`/issue/${ticketKey}/comment`, payload);
    } catch (error) {
      this.logger.error(`Error al agregar comentario en Jira: ${error.message}`, error.stack);
      throw new Error(`Error al agregar comentario en Jira: ${error.message}`);
    }
  }

  private async transicionarTicket(ticketKey: string, nuevoEstado: string): Promise<void> {
    // TODO: Implementar lógica de transiciones
    // Necesitamos mapear el estado deseado a una transición válida
    this.logger.log(`Transicionando ticket ${ticketKey} a estado ${nuevoEstado}`);
  }

  private isDevMode(): boolean {
    return this.configService.get<string>('NODE_ENV', 'development') === 'development';
  }

  private mockCrearTicket(request: CrearTicketJiraRequestDto): CrearTicketJiraResponseDto {
    const mockKey = `${request.proyecto}-${Math.floor(Math.random() * 10000)}`;
    this.logger.warn(`MODO DESARROLLO: Simulando creación de ticket ${mockKey}`);

    return {
      success: true,
      ticketId: `mock-${Date.now()}`,
      ticketKey: mockKey,
      urlTicket: `${this.baseUrl}/browse/${mockKey}`,
      message: 'Ticket creado en modo simulación (desarrollo)',
    };
  }

  private mockObtenerTicket(ticketKey: string): any {
    this.logger.warn(`MODO DESARROLLO: Simulando obtención de ticket ${ticketKey}`);

    return {
      id: `mock-${ticketKey}`,
      key: ticketKey,
      fields: {
        summary: 'Mock Ticket',
        status: { name: 'Open' },
        priority: { name: 'Medium' },
      },
    };
  }
}
