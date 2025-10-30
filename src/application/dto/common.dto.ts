export class ErrorResponseDto {
  success: false;
  error: string;
  message: string;
  statusCode: number;
  timestamp: string;
  path?: string;
  details?: any;
}

export class SuccessResponseDto<T = any> {
  success: true;
  data: T;
  message?: string;
  timestamp: string;
}

export class PaginatedResponseDto<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class HealthCheckResponseDto {
  status: 'ok' | 'error';
  timestamp: string;
  uptime: number;
  services: {
    database: 'connected' | 'disconnected';
    jira: 'connected' | 'disconnected';
  };
}
