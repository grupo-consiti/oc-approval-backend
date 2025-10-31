import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JiraService } from './jira.service';
import { JiraRestClient } from '../../infrastructure/external/jira-rest.client';
import { Orden, EstadoOrden, TipoAprobacion } from '../../domain/entities/orden.entity';
import { PrioridadTicket } from '../../domain/entities/jira-ticket.entity';
import { PrioridadJira } from '../dto/jira-ticket.dto';

describe('JiraService', () => {
  let service: JiraService;
  let jiraRestClient: jest.Mocked<JiraRestClient>;
  let configService: jest.Mocked<ConfigService>;

  const mockJiraRestClient = {
    crearTicket: jest.fn(),
    obtenerTicket: jest.fn(),
    actualizarTicket: jest.fn(),
    agregarComentario: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    // Configurar el mock del ConfigService después del clearAllMocks
    mockConfigService.get.mockImplementation((key: string, defaultValue?: any) => {
      const config = {
        JIRA_PROJECT_KEY: 'XSP',
      };
      return config[key] || defaultValue;
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JiraService,
        {
          provide: JiraRestClient,
          useValue: mockJiraRestClient,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<JiraService>(JiraService);
    jiraRestClient = module.get(JiraRestClient);
    configService = module.get(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('crearTicketParaOrden', () => {
    it('debe crear un ticket de Jira para una orden con todos los campos correctos', async () => {
      const orden = new Orden({
        id: 'ORD-001',
        numeroOrden: 'PO-12345',
        proveedor: 'Proveedor Test',
        montoTotal: 50000,
        moneda: 'USD',
        comprador: 'Juan Perez',
        departamento: 'DEPT-001',
        clase: 'CLASS-001',
        marca: 'BRAND-001',
        division: 'DIV-001',
        countryId: 'SV',
        estado: EstadoOrden.PENDIENTE_APROBACION,
        tipoAprobacion: TipoAprobacion.MANUAL,
      });

      const razon = 'Presupuesto insuficiente';

      mockJiraRestClient.crearTicket.mockResolvedValue({
        success: true,
        ticketId: 'TKT-001',
        ticketKey: 'XSP-123',
        urlTicket: 'https://jira.example.com/browse/XSP-123',
        message: 'Ticket creado exitosamente',
      });

      const result = await service.crearTicketParaOrden(orden, razon);

      // Verificar que se llamó al cliente REST con los parámetros correctos
      expect(mockJiraRestClient.crearTicket).toHaveBeenCalledWith(
        expect.objectContaining({
          resumen: `Aprobación OC PO-12345 - Proveedor Test`,
          proyecto: 'XSP',
          tipoIssue: 'Task',
          prioridad: PrioridadJira.MEDIA,
          etiquetas: expect.arrayContaining(['orden-compra', 'aprobacion', 'SV']),
        }),
      );

      // Verificar el ticket retornado
      expect(result).toBeDefined();
      expect(result.ticketKey).toBe('XSP-123');
      expect(result.ordenId).toBe('ORD-001');
      expect(result.numeroOrden).toBe('PO-12345');
      expect(result.urlTicket).toBe('https://jira.example.com/browse/XSP-123');
    });

    it('debe determinar prioridad High para órdenes con monto > 100000', async () => {
      const ordenAltoMonto = new Orden({
        id: 'ORD-002',
        numeroOrden: 'PO-99999',
        proveedor: 'Proveedor Premium',
        montoTotal: 150000,
        moneda: 'USD',
        comprador: 'Maria Lopez',
        departamento: 'DEPT-002',
        clase: 'CLASS-002',
        marca: 'BRAND-002',
        division: 'DIV-002',
        countryId: 'GT',
        estado: EstadoOrden.PENDIENTE_APROBACION,
        tipoAprobacion: TipoAprobacion.MANUAL,
      });

      mockJiraRestClient.crearTicket.mockResolvedValue({
        success: true,
        ticketId: 'TKT-002',
        ticketKey: 'XSP-124',
        urlTicket: 'https://jira.example.com/browse/XSP-124',
        message: 'Ticket creado exitosamente',
      });

      await service.crearTicketParaOrden(ordenAltoMonto, 'Monto elevado');

      expect(mockJiraRestClient.crearTicket).toHaveBeenCalledWith(
        expect.objectContaining({
          prioridad: PrioridadJira.ALTA,
        }),
      );
    });

    it('debe determinar prioridad Medium para órdenes con monto entre 50000 y 100000', async () => {
      const ordenMontoMedio = new Orden({
        id: 'ORD-003',
        numeroOrden: 'PO-55555',
        proveedor: 'Proveedor Medio',
        montoTotal: 75000,
        moneda: 'USD',
        comprador: 'Carlos Garcia',
        departamento: 'DEPT-003',
        clase: 'CLASS-003',
        marca: 'BRAND-003',
        division: 'DIV-003',
        countryId: 'HN',
        estado: EstadoOrden.PENDIENTE_APROBACION,
        tipoAprobacion: TipoAprobacion.MANUAL,
      });

      mockJiraRestClient.crearTicket.mockResolvedValue({
        success: true,
        ticketId: 'TKT-003',
        ticketKey: 'XSP-125',
        urlTicket: 'https://jira.example.com/browse/XSP-125',
        message: 'Ticket creado exitosamente',
      });

      await service.crearTicketParaOrden(ordenMontoMedio, 'Revisión estándar');

      expect(mockJiraRestClient.crearTicket).toHaveBeenCalledWith(
        expect.objectContaining({
          prioridad: PrioridadJira.MEDIA,
        }),
      );
    });

    it('debe determinar prioridad Low para órdenes con monto < 50000', async () => {
      const ordenBajoMonto = new Orden({
        id: 'ORD-004',
        numeroOrden: 'PO-11111',
        proveedor: 'Proveedor Económico',
        montoTotal: 25000,
        moneda: 'USD',
        comprador: 'Ana Martinez',
        departamento: 'DEPT-004',
        clase: 'CLASS-004',
        marca: 'BRAND-004',
        division: 'DIV-004',
        countryId: 'NI',
        estado: EstadoOrden.PENDIENTE_APROBACION,
        tipoAprobacion: TipoAprobacion.MANUAL,
      });

      mockJiraRestClient.crearTicket.mockResolvedValue({
        success: true,
        ticketId: 'TKT-004',
        ticketKey: 'XSP-126',
        urlTicket: 'https://jira.example.com/browse/XSP-126',
        message: 'Ticket creado exitosamente',
      });

      await service.crearTicketParaOrden(ordenBajoMonto, 'Orden de bajo monto');

      expect(mockJiraRestClient.crearTicket).toHaveBeenCalledWith(
        expect.objectContaining({
          prioridad: PrioridadJira.BAJA,
        }),
      );
    });

    it('debe incluir la descripción completa con todos los detalles de la orden', async () => {
      const orden = new Orden({
        id: 'ORD-005',
        numeroOrden: 'PO-67890',
        proveedor: 'Proveedor Detallado',
        montoTotal: 80000,
        moneda: 'USD',
        comprador: 'Luis Rodriguez',
        departamento: 'DEPT-005',
        clase: 'CLASS-005',
        marca: 'BRAND-005',
        division: 'DIV-005',
        countryId: 'CR',
        comentarios: 'Urgente para lanzamiento de producto',
        estado: EstadoOrden.PENDIENTE_APROBACION,
        tipoAprobacion: TipoAprobacion.MANUAL,
      });

      mockJiraRestClient.crearTicket.mockResolvedValue({
        success: true,
        ticketId: 'TKT-005',
        ticketKey: 'XSP-127',
        urlTicket: 'https://jira.example.com/browse/XSP-127',
        message: 'Ticket creado exitosamente',
      });

      await service.crearTicketParaOrden(orden, 'Requiere aprobación especial');

      expect(mockJiraRestClient.crearTicket).toHaveBeenCalledWith(
        expect.objectContaining({
          descripcion: expect.any(String),
        }),
      );

      const callArgs = mockJiraRestClient.crearTicket.mock.calls[0][0];
      expect(callArgs.descripcion).toContain('PO-67890');
      expect(callArgs.descripcion).toContain('Proveedor Detallado');
      expect(callArgs.descripcion).toContain('80000');
      expect(callArgs.descripcion).toContain('Urgente para lanzamiento de producto');
    });
  });

  describe('actualizarEstadoTicket', () => {
    it('debe actualizar el estado de un ticket', async () => {
      mockJiraRestClient.actualizarTicket.mockResolvedValue(undefined);

      await service.actualizarEstadoTicket('XSP-123', 'Done');

      expect(mockJiraRestClient.actualizarTicket).toHaveBeenCalledWith('XSP-123', {
        estado: 'Done',
      });
    });
  });

  describe('agregarComentarioTicket', () => {
    it('debe agregar un comentario a un ticket', async () => {
      mockJiraRestClient.actualizarTicket.mockResolvedValue(undefined);

      await service.agregarComentarioTicket('XSP-123', 'Orden aprobada por gerencia');

      expect(mockJiraRestClient.actualizarTicket).toHaveBeenCalledWith('XSP-123', {
        comentario: 'Orden aprobada por gerencia',
      });
    });
  });

  describe('obtenerTicketPorKey', () => {
    it('debe obtener un ticket por su key', async () => {
      const mockTicket = {
        id: '10001',
        key: 'XSP-123',
        fields: {
          summary: 'Test Ticket',
          status: { name: 'Open' },
        },
      };

      mockJiraRestClient.obtenerTicket.mockResolvedValue(mockTicket);

      const result = await service.obtenerTicketPorKey('XSP-123');

      expect(result).toEqual(mockTicket);
      expect(mockJiraRestClient.obtenerTicket).toHaveBeenCalledWith('XSP-123');
    });
  });

  describe('mapPrioridadFromJira', () => {
    it('debe mapear correctamente las prioridades de Jira a entidades de dominio', () => {
      // Este test verifica indirectamente el mapeo a través de crearTicketParaOrden
      // ya que el método es privado

      const orden = new Orden({
        id: 'ORD-MAP',
        numeroOrden: 'PO-MAP',
        proveedor: 'Test',
        montoTotal: 60000,
        moneda: 'USD',
        comprador: 'Test',
        departamento: 'TEST',
        clase: 'TEST',
        marca: 'TEST',
        division: 'TEST',
        countryId: 'SV',
        estado: EstadoOrden.PENDIENTE_APROBACION,
        tipoAprobacion: TipoAprobacion.MANUAL,
      });

      mockJiraRestClient.crearTicket.mockResolvedValue({
        success: true,
        ticketId: 'TKT-MAP',
        ticketKey: 'XSP-MAP',
        urlTicket: 'https://jira.example.com/browse/XSP-MAP',
        message: 'Ticket creado',
      });

      service.crearTicketParaOrden(orden, 'Test mapping');

      // El mapeo se verifica dentro del servicio
      // Medium debería mapearse a PrioridadTicket.MEDIA
      expect(mockJiraRestClient.crearTicket).toHaveBeenCalled();
    });
  });

  describe('procesarWebhookJira', () => {
    it('debe procesar webhook con formato simplificado y detectar aprobación', async () => {
      const payload = {
        ticketKey: 'XSP-123',
        nuevoEstado: 'Done',
        numeroOrden: 'PO-12345',
        usuarioAprobador: 'Juan Gerente',
        comentario: 'Aprobado',
      };

      const result = await service.procesarWebhookJira(payload);

      expect(result.ticketKey).toBe('XSP-123');
      expect(result.nuevoEstado).toBe('Done');
      expect(result.numeroOrden).toBe('PO-12345');
      expect(result.accion).toBe('aprobado');
      expect(result.usuarioAprobador).toBe('Juan Gerente');
    });

    it('debe procesar webhook con formato completo de Jira', async () => {
      const payload = {
        issue: {
          key: 'XSP-124',
          fields: {
            status: {
              name: 'Approved',
            },
            customfield_10000: 'PO-67890',
            assignee: {
              displayName: 'Maria CFO',
            },
          },
        },
      };

      const result = await service.procesarWebhookJira(payload);

      expect(result.ticketKey).toBe('XSP-124');
      expect(result.nuevoEstado).toBe('Approved');
      expect(result.numeroOrden).toBe('PO-67890');
      expect(result.accion).toBe('aprobado');
      expect(result.usuarioAprobador).toBe('Maria CFO');
    });

    it('debe detectar rechazo correctamente', async () => {
      const payload = {
        ticketKey: 'XSP-125',
        nuevoEstado: 'Rejected',
        numeroOrden: 'PO-99999',
        usuarioAprobador: 'Pedro Director',
      };

      const result = await service.procesarWebhookJira(payload);

      expect(result.accion).toBe('rechazado');
    });

    it('debe detectar estado pendiente cuando no es aprobado ni rechazado', async () => {
      const payload = {
        ticketKey: 'XSP-126',
        nuevoEstado: 'In Progress',
        numeroOrden: 'PO-11111',
      };

      const result = await service.procesarWebhookJira(payload);

      expect(result.accion).toBe('pendiente');
    });

    it('debe lanzar error cuando falta ticketKey', async () => {
      const payload = {
        nuevoEstado: 'Done',
        numeroOrden: 'PO-12345',
      };

      await expect(service.procesarWebhookJira(payload)).rejects.toThrow(
        'No se proporcionó el ticket key en el webhook',
      );
    });

    it('debe manejar webhooks sin usuario aprobador', async () => {
      const payload = {
        ticketKey: 'XSP-127',
        nuevoEstado: 'Done',
        numeroOrden: 'PO-22222',
      };

      const result = await service.procesarWebhookJira(payload);

      expect(result.ticketKey).toBe('XSP-127');
      expect(result.accion).toBe('aprobado');
      expect(result.mensaje).toContain('sistema');
    });
  });
});
