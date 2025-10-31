import { Controller, Post, Body, HttpCode, HttpStatus, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JiraService } from '../application/services/jira.service';
import { WebhookJiraDto } from '../application/dto/webhook-jira.dto';

@ApiTags('Webhooks')
@Controller('webhooks')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(private readonly jiraService: JiraService) {}

  @Post('jira')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Recibir eventos de Jira (aprobaciones, rechazos)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Webhook procesado exitosamente',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Payload inválido',
  })
  async procesarWebhookJira(@Body() payload: WebhookJiraDto): Promise<any> {
    this.logger.log('========================================');
    this.logger.log('WEBHOOK RECIBIDO DE JIRA');
    this.logger.log('========================================');
    this.logger.log(`Ticket Key: ${payload.ticketKey || payload.issue?.key}`);
    this.logger.log(`Nuevo Estado: ${payload.nuevoEstado || payload.issue?.fields?.status?.name}`);
    this.logger.log('Payload completo:');
    this.logger.log(JSON.stringify(payload, null, 2));

    try {
      const result = await this.jiraService.procesarWebhookJira(payload);

      this.logger.log('✅ Webhook procesado exitosamente');
      this.logger.log('========================================');

      return {
        success: true,
        message: 'Webhook procesado correctamente',
        data: result,
      };
    } catch (error) {
      this.logger.error('❌ Error al procesar webhook de Jira');
      this.logger.error(`Error: ${error.message}`);
      this.logger.error(error.stack);
      this.logger.error('========================================');

      throw error;
    }
  }

  @Post('jira/test')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Endpoint de prueba para webhooks de Jira' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Test exitoso',
  })
  async testWebhook(@Body() payload: any): Promise<any> {
    this.logger.log('Test webhook recibido:', JSON.stringify(payload, null, 2));

    return {
      success: true,
      message: 'Test webhook recibido correctamente',
      timestamp: new Date().toISOString(),
      payloadReceived: payload,
    };
  }
}
