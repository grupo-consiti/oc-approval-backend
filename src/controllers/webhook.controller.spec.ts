import { Test, TestingModule } from '@nestjs/testing';
import { WebhookController } from './webhook.controller';
import { JiraService } from '../application/services/jira.service';
import { WebhookJiraDto } from '../application/dto/webhook-jira.dto';

describe('WebhookController', () => {
  let controller: WebhookController;
  let jiraService: jest.Mocked<JiraService>;

  const mockJiraService = {
    procesarWebhookJira: jest.fn(),
    crearTicketParaOrden: jest.fn(),
    actualizarEstadoTicket: jest.fn(),
    agregarComentarioTicket: jest.fn(),
    obtenerTicketPorKey: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [WebhookController],
      providers: [
        {
          provide: JiraService,
          useValue: mockJiraService,
        },
      ],
    }).compile();

    controller = module.get<WebhookController>(WebhookController);
    jiraService = module.get(JiraService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('procesarWebhookJira', () => {
    it('debe procesar un webhook de aprobación correctamente', async () => {
      const payload: WebhookJiraDto = {
        ticketKey: 'XSP-123',
        nuevoEstado: 'Done',
        numeroOrden: 'PO-12345',
        usuarioAprobador: 'Juan Gerente',
        comentario: 'Orden aprobada con presupuesto disponible',
      };

      const mockResult = {
        ticketKey: 'XSP-123',
        nuevoEstado: 'Done',
        numeroOrden: 'PO-12345',
        accion: 'aprobado',
        usuarioAprobador: 'Juan Gerente',
        mensaje: 'Webhook procesado: Orden aprobado por Juan Gerente',
        timestamp: expect.any(String),
      };

      mockJiraService.procesarWebhookJira.mockResolvedValue(mockResult);

      const result = await controller.procesarWebhookJira(payload);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Webhook procesado correctamente');
      expect(result.data).toEqual(mockResult);
      expect(mockJiraService.procesarWebhookJira).toHaveBeenCalledWith(payload);
    });

    it('debe procesar un webhook de rechazo correctamente', async () => {
      const payload: WebhookJiraDto = {
        ticketKey: 'XSP-124',
        nuevoEstado: 'Rejected',
        numeroOrden: 'PO-67890',
        usuarioAprobador: 'Maria CFO',
        comentario: 'Presupuesto insuficiente, orden rechazada',
      };

      const mockResult = {
        ticketKey: 'XSP-124',
        nuevoEstado: 'Rejected',
        numeroOrden: 'PO-67890',
        accion: 'rechazado',
        usuarioAprobador: 'Maria CFO',
        mensaje: 'Webhook procesado: Orden rechazado por Maria CFO',
        timestamp: expect.any(String),
      };

      mockJiraService.procesarWebhookJira.mockResolvedValue(mockResult);

      const result = await controller.procesarWebhookJira(payload);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Webhook procesado correctamente');
      expect(result.data.accion).toBe('rechazado');
      expect(mockJiraService.procesarWebhookJira).toHaveBeenCalledWith(payload);
    });

    it('debe manejar webhooks con formato completo de Jira', async () => {
      const payload: WebhookJiraDto = {
        webhookEvent: 'jira:issue_updated',
        timestamp: '2025-10-31T10:00:00.000Z',
        issue: {
          key: 'XSP-125',
          id: '10001',
          fields: {
            summary: 'Aprobación OC PO-99999',
            status: {
              name: 'Approved',
              id: '3',
            },
            assignee: {
              displayName: 'Pedro Director',
              emailAddress: 'pedro@example.com',
            },
            customfield_10000: 'PO-99999',
          },
        },
        user: {
          displayName: 'Pedro Director',
          emailAddress: 'pedro@example.com',
          accountId: 'account-123',
        },
      };

      const mockResult = {
        ticketKey: 'XSP-125',
        nuevoEstado: 'Approved',
        numeroOrden: 'PO-99999',
        accion: 'aprobado',
        usuarioAprobador: 'Pedro Director',
        mensaje: 'Webhook procesado: Orden aprobado por Pedro Director',
        timestamp: expect.any(String),
      };

      mockJiraService.procesarWebhookJira.mockResolvedValue(mockResult);

      const result = await controller.procesarWebhookJira(payload);

      expect(result.success).toBe(true);
      expect(result.data.ticketKey).toBe('XSP-125');
      expect(result.data.nuevoEstado).toBe('Approved');
      expect(result.data.numeroOrden).toBe('PO-99999');
    });

    it('debe lanzar error cuando falta ticketKey en el payload', async () => {
      const payload: WebhookJiraDto = {
        nuevoEstado: 'Done',
        numeroOrden: 'PO-12345',
      };

      mockJiraService.procesarWebhookJira.mockRejectedValue(
        new Error('No se proporcionó el ticket key en el webhook'),
      );

      await expect(controller.procesarWebhookJira(payload)).rejects.toThrow(
        'No se proporcionó el ticket key en el webhook',
      );

      expect(mockJiraService.procesarWebhookJira).toHaveBeenCalledWith(payload);
    });

    it('debe manejar errores del servicio correctamente', async () => {
      const payload: WebhookJiraDto = {
        ticketKey: 'XSP-999',
        nuevoEstado: 'Done',
      };

      const error = new Error('Error al actualizar orden en base de datos');
      mockJiraService.procesarWebhookJira.mockRejectedValue(error);

      await expect(controller.procesarWebhookJira(payload)).rejects.toThrow(
        'Error al actualizar orden en base de datos',
      );
    });

    it('debe procesar webhook con estado en progreso (sin acción)', async () => {
      const payload: WebhookJiraDto = {
        ticketKey: 'XSP-126',
        nuevoEstado: 'In Progress',
        numeroOrden: 'PO-11111',
        usuarioAprobador: 'Ana Analista',
      };

      const mockResult = {
        ticketKey: 'XSP-126',
        nuevoEstado: 'In Progress',
        numeroOrden: 'PO-11111',
        accion: 'pendiente',
        usuarioAprobador: 'Ana Analista',
        mensaje: 'Webhook procesado: Orden pendiente por Ana Analista',
        timestamp: expect.any(String),
      };

      mockJiraService.procesarWebhookJira.mockResolvedValue(mockResult);

      const result = await controller.procesarWebhookJira(payload);

      expect(result.success).toBe(true);
      expect(result.data.accion).toBe('pendiente');
    });
  });

  describe('testWebhook', () => {
    it('debe responder correctamente al endpoint de prueba', async () => {
      const testPayload = {
        test: 'data',
        timestamp: '2025-10-31T10:00:00.000Z',
      };

      const result = await controller.testWebhook(testPayload);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Test webhook recibido correctamente');
      expect(result.timestamp).toBeDefined();
      expect(result.payloadReceived).toEqual(testPayload);
    });

    it('debe aceptar cualquier payload en el endpoint de prueba', async () => {
      const arbitraryPayload = {
        foo: 'bar',
        nested: {
          data: [1, 2, 3],
        },
      };

      const result = await controller.testWebhook(arbitraryPayload);

      expect(result.success).toBe(true);
      expect(result.payloadReceived).toEqual(arbitraryPayload);
    });
  });
});
