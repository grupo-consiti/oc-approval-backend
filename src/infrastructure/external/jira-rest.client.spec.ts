import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JiraRestClient } from './jira-rest.client';
import { CrearTicketJiraRequestDto, PrioridadJira } from '../../application/dto/jira-ticket.dto';
import axios from 'axios';

// Mock de axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('JiraRestClient', () => {
  let client: JiraRestClient;
  let configService: ConfigService;

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    // Reconfigurar el mock del ConfigService después del clearAllMocks
    mockConfigService.get.mockImplementation((key: string, defaultValue?: any) => {
      const config = {
        JIRA_BASE_URL: 'https://test.atlassian.net',
        JIRA_EMAIL: 'test@example.com',
        JIRA_API_TOKEN: 'test-token-12345678',
        NODE_ENV: 'development', // Cambiar a development para activar modo mock
      };
      return config[key] || defaultValue;
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JiraRestClient,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    client = module.get<JiraRestClient>(JiraRestClient);
    configService = module.get<ConfigService>(ConfigService);

    // Mock axios.create para retornar un objeto con métodos mockeados
    (mockedAxios.create as jest.Mock).mockReturnValue({
      post: jest.fn(),
      get: jest.fn(),
      put: jest.fn(),
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('debe inicializar el cliente con la configuración correcta', () => {
      expect(client).toBeDefined();
      expect(configService.get).toHaveBeenCalledWith('JIRA_BASE_URL', 'https://catcocr.atlassian.net');
      expect(configService.get).toHaveBeenCalledWith('JIRA_EMAIL', '');
      expect(configService.get).toHaveBeenCalledWith('JIRA_API_TOKEN', '');
    });
  });

  describe('crearTicket', () => {
    it('debe crear un ticket exitosamente con todos los campos requeridos', async () => {
      const mockAxiosInstance = {
        post: jest.fn().mockResolvedValue({
          data: {
            id: '10001',
            key: 'XSP-123',
            self: 'https://test.atlassian.net/rest/api/3/issue/10001',
          },
        }),
        get: jest.fn(),
        put: jest.fn(),
      };

      (mockedAxios.create as jest.Mock).mockReturnValue(mockAxiosInstance);

      // Recrear el cliente con el nuevo mock
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          JiraRestClient,
          {
            provide: ConfigService,
            useValue: mockConfigService,
          },
        ],
      }).compile();

      const testClient = module.get<JiraRestClient>(JiraRestClient);

      const request: CrearTicketJiraRequestDto = {
        resumen: 'Test Ticket',
        descripcion: 'Test Description',
        proyecto: 'XSP',
        tipoIssue: 'Task',
        prioridad: PrioridadJira.MEDIA,
        etiquetas: ['test', 'automated'],
      };

      const result = await testClient.crearTicket(request);

      expect(result).toEqual({
        success: true,
        ticketId: '10001',
        ticketKey: 'XSP-123',
        urlTicket: 'https://test.atlassian.net/browse/XSP-123',
        message: 'Ticket creado exitosamente en Jira',
      });

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        '/issue',
        expect.objectContaining({
          fields: expect.objectContaining({
            project: { key: 'XSP' },
            summary: 'Test Ticket',
            issuetype: { name: 'Task' },
            priority: { name: 'Medium' },
            labels: ['test', 'automated'],
          }),
        }),
      );
    });

    it('debe crear un ticket con asignación cuando se proporciona asignadoA', async () => {
      const mockAxiosInstance = {
        post: jest.fn().mockResolvedValue({
          data: {
            id: '10002',
            key: 'XSP-124',
            self: 'https://test.atlassian.net/rest/api/3/issue/10002',
          },
        }),
        get: jest.fn(),
        put: jest.fn(),
      };

      (mockedAxios.create as jest.Mock).mockReturnValue(mockAxiosInstance);

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          JiraRestClient,
          {
            provide: ConfigService,
            useValue: mockConfigService,
          },
        ],
      }).compile();

      const testClient = module.get<JiraRestClient>(JiraRestClient);

      const request: CrearTicketJiraRequestDto = {
        resumen: 'Assigned Ticket',
        descripcion: 'Test with assignee',
        proyecto: 'XSP',
        tipoIssue: 'Task',
        asignadoA: 'user-account-id-123',
      };

      await testClient.crearTicket(request);

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        '/issue',
        expect.objectContaining({
          fields: expect.objectContaining({
            assignee: { accountId: 'user-account-id-123' },
          }),
        }),
      );
    });

    it('debe manejar errores de autenticación correctamente', async () => {
      const mockAxiosInstance = {
        post: jest.fn().mockRejectedValue({
          message: 'Request failed with status code 401',
          response: {
            status: 401,
            statusText: 'Unauthorized',
            data: {
              errorMessages: ['Invalid credentials'],
            },
          },
        }),
        get: jest.fn(),
        put: jest.fn(),
      };

      (mockedAxios.create as jest.Mock).mockReturnValue(mockAxiosInstance);

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          JiraRestClient,
          {
            provide: ConfigService,
            useValue: mockConfigService,
          },
        ],
      }).compile();

      const testClient = module.get<JiraRestClient>(JiraRestClient);

      const request: CrearTicketJiraRequestDto = {
        resumen: 'Test Ticket',
        descripcion: 'Test Description',
        proyecto: 'XSP',
        tipoIssue: 'Task',
      };

      await expect(testClient.crearTicket(request)).rejects.toThrow(
        'Error al crear ticket en Jira: Request failed with status code 401',
      );
    });

    it('debe manejar errores de validación de campos', async () => {
      const mockAxiosInstance = {
        post: jest.fn().mockRejectedValue({
          message: 'Request failed with status code 400',
          response: {
            status: 400,
            statusText: 'Bad Request',
            data: {
              errors: {
                summary: 'Summary is required',
              },
            },
          },
        }),
        get: jest.fn(),
        put: jest.fn(),
      };

      (mockedAxios.create as jest.Mock).mockReturnValue(mockAxiosInstance);

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          JiraRestClient,
          {
            provide: ConfigService,
            useValue: mockConfigService,
          },
        ],
      }).compile();

      const testClient = module.get<JiraRestClient>(JiraRestClient);

      const request: CrearTicketJiraRequestDto = {
        resumen: '',
        descripcion: 'Test Description',
        proyecto: 'XSP',
        tipoIssue: 'Task',
      };

      await expect(testClient.crearTicket(request)).rejects.toThrow('Error al crear ticket en Jira');
    });

    it('debe usar prioridad Medium por defecto cuando no se especifica', async () => {
      const mockAxiosInstance = {
        post: jest.fn().mockResolvedValue({
          data: {
            id: '10003',
            key: 'XSP-125',
          },
        }),
        get: jest.fn(),
        put: jest.fn(),
      };

      (mockedAxios.create as jest.Mock).mockReturnValue(mockAxiosInstance);

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          JiraRestClient,
          {
            provide: ConfigService,
            useValue: mockConfigService,
          },
        ],
      }).compile();

      const testClient = module.get<JiraRestClient>(JiraRestClient);

      const request: CrearTicketJiraRequestDto = {
        resumen: 'No Priority Ticket',
        descripcion: 'Test without priority',
        proyecto: 'XSP',
        tipoIssue: 'Task',
      };

      await testClient.crearTicket(request);

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        '/issue',
        expect.objectContaining({
          fields: expect.objectContaining({
            priority: { name: 'Medium' },
          }),
        }),
      );
    });
  });

  describe('obtenerTicket', () => {
    it('debe obtener un ticket exitosamente en modo producción', async () => {
      const mockConfigServiceProd = {
        get: jest.fn((key: string, defaultValue?: any) => {
          const config = {
            JIRA_BASE_URL: 'https://test.atlassian.net',
            JIRA_EMAIL: 'test@example.com',
            JIRA_API_TOKEN: 'test-token',
            NODE_ENV: 'production',
          };
          return config[key] || defaultValue;
        }),
      };

      const mockAxiosInstance = {
        get: jest.fn().mockResolvedValue({
          data: {
            id: '10001',
            key: 'XSP-123',
            fields: {
              summary: 'Test Ticket',
              status: { name: 'Open' },
              priority: { name: 'Medium' },
            },
          },
        }),
        post: jest.fn(),
        put: jest.fn(),
      };

      (mockedAxios.create as jest.Mock).mockReturnValue(mockAxiosInstance);

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          JiraRestClient,
          {
            provide: ConfigService,
            useValue: mockConfigServiceProd,
          },
        ],
      }).compile();

      const testClient = module.get<JiraRestClient>(JiraRestClient);

      const result = await testClient.obtenerTicket('XSP-123');

      expect(result).toEqual({
        id: '10001',
        key: 'XSP-123',
        fields: {
          summary: 'Test Ticket',
          status: { name: 'Open' },
          priority: { name: 'Medium' },
        },
      });

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/issue/XSP-123');
    });

    it('debe retornar mock en modo desarrollo', async () => {
      const result = await client.obtenerTicket('XSP-999');

      expect(result).toEqual({
        id: 'mock-XSP-999',
        key: 'XSP-999',
        fields: {
          summary: 'Mock Ticket',
          status: { name: 'Open' },
          priority: { name: 'Medium' },
        },
      });
    });
  });

  describe('actualizarTicket', () => {
    it('debe actualizar campos de un ticket', async () => {
      const mockConfigServiceProd = {
        get: jest.fn((key: string, defaultValue?: any) => {
          const config = {
            JIRA_BASE_URL: 'https://test.atlassian.net',
            JIRA_EMAIL: 'test@example.com',
            JIRA_API_TOKEN: 'test-token',
            NODE_ENV: 'production',
          };
          return config[key] || defaultValue;
        }),
      };

      const mockAxiosInstance = {
        put: jest.fn().mockResolvedValue({ data: {} }),
        post: jest.fn().mockResolvedValue({ data: {} }),
        get: jest.fn(),
      };

      (mockedAxios.create as jest.Mock).mockReturnValue(mockAxiosInstance);

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          JiraRestClient,
          {
            provide: ConfigService,
            useValue: mockConfigServiceProd,
          },
        ],
      }).compile();

      const testClient = module.get<JiraRestClient>(JiraRestClient);

      await testClient.actualizarTicket('XSP-123', {
        asignadoA: 'user-123',
        prioridad: 'High',
      });

      expect(mockAxiosInstance.put).toHaveBeenCalledWith(
        '/issue/XSP-123',
        expect.objectContaining({
          fields: expect.objectContaining({
            assignee: { accountId: 'user-123' },
            priority: { name: 'High' },
          }),
        }),
      );
    });
  });

  describe('agregarComentario', () => {
    it('debe agregar un comentario a un ticket en modo producción', async () => {
      const mockConfigServiceProd = {
        get: jest.fn((key: string, defaultValue?: any) => {
          const config = {
            JIRA_BASE_URL: 'https://test.atlassian.net',
            JIRA_EMAIL: 'test@example.com',
            JIRA_API_TOKEN: 'test-token',
            NODE_ENV: 'production',
          };
          return config[key] || defaultValue;
        }),
      };

      const mockAxiosInstance = {
        post: jest.fn().mockResolvedValue({ data: {} }),
        get: jest.fn(),
        put: jest.fn(),
      };

      (mockedAxios.create as jest.Mock).mockReturnValue(mockAxiosInstance);

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          JiraRestClient,
          {
            provide: ConfigService,
            useValue: mockConfigServiceProd,
          },
        ],
      }).compile();

      const testClient = module.get<JiraRestClient>(JiraRestClient);

      await testClient.agregarComentario('XSP-123', 'Test comment');

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        '/issue/XSP-123/comment',
        expect.objectContaining({
          body: expect.objectContaining({
            type: 'doc',
            version: 1,
            content: expect.arrayContaining([
              expect.objectContaining({
                type: 'paragraph',
                content: expect.arrayContaining([
                  expect.objectContaining({
                    type: 'text',
                    text: 'Test comment',
                  }),
                ]),
              }),
            ]),
          }),
        }),
      );
    });

    it('debe simular agregar comentario en modo desarrollo', async () => {
      await expect(client.agregarComentario('XSP-123', 'Dev comment')).resolves.not.toThrow();
    });
  });
});
