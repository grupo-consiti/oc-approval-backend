import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthCheckResponseDto } from '../application/dto/common.dto';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Verificar el estado de salud del servicio' })
  @ApiResponse({
    status: 200,
    description: 'Estado del servicio',
    type: HealthCheckResponseDto,
  })
  getHealth(): HealthCheckResponseDto {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      services: {
        database: 'connected', // TODO: Verificar conexión real
        jira: 'connected', // TODO: Verificar conexión real
      },
    };
  }
}
