import { Controller, Post, Body, Get, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { OrdenEvaluacionService } from '../application/services/orden-evaluacion.service';
import { EvaluarOrdenRequestDto, EvaluarOrdenResponseDto } from '../application/dto/evaluar-orden.dto';

@ApiTags('Órdenes')
@Controller('ordenes')
export class OrdenController {
  constructor(private readonly ordenEvaluacionService: OrdenEvaluacionService) {}

  @Post('evaluar')
  @ApiOperation({ summary: 'Evaluar una orden de compra y determinar si requiere aprobación' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Orden evaluada exitosamente',
    type: EvaluarOrdenResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Datos de entrada inválidos',
  })
  async evaluarOrden(@Body() request: EvaluarOrdenRequestDto): Promise<EvaluarOrdenResponseDto> {
    return this.ordenEvaluacionService.evaluarOrden(request);
  }

  @Get('pendientes')
  @ApiOperation({ summary: 'Listar órdenes pendientes de aprobación' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lista de órdenes pendientes',
  })
  async listarPendientes() {
    return this.ordenEvaluacionService.obtenerOrdenesPendientes();
  }

  @Get('health')
  @ApiOperation({ summary: 'Health check del módulo de órdenes' })
  health() {
    return {
      status: 'ok',
      module: 'ordenes',
      timestamp: new Date().toISOString()
    };
  }

  // TODO Tarea #16-17: Implementar endpoints de aprobación/rechazo
  // @Get(':id')
  // async obtenerOrden(@Param('id') id: string) {}

  // @Get()
  // async listarOrdenes(@Query() filtros: any) {}

  // @Post(':id/aprobar')
  // async aprobarOrden(@Param('id') id: string, @Body() request: AprobarOrdenRequestDto) {}

  // @Post(':id/rechazar')
  // async rechazarOrden(@Param('id') id: string, @Body() request: RechazarOrdenRequestDto) {}
}
