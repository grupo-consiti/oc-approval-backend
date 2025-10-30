import { Injectable, Inject } from '@nestjs/common';
import { REPOSITORY_TOKENS } from '../../domain/repositories/tokens';
import { IOrdenRepository } from '../../domain/repositories/iorden.repository';
import { IOTBRepository } from '../../domain/repositories/iotb.repository';
import { Orden, TipoAprobacion, EstadoOrden } from '../../domain/entities/orden.entity';
import { EvaluarOrdenRequestDto, EvaluarOrdenResponseDto } from '../dto/evaluar-orden.dto';
import { JiraService } from './jira.service';

@Injectable()
export class OrdenEvaluacionService {
  constructor(
    @Inject(REPOSITORY_TOKENS.ORDEN_REPOSITORY)
    private readonly ordenRepository: IOrdenRepository,
    @Inject(REPOSITORY_TOKENS.OTB_REPOSITORY)
    private readonly otbRepository: IOTBRepository,
    private readonly jiraService: JiraService,
  ) {}

  async evaluarOrden(request: EvaluarOrdenRequestDto): Promise<EvaluarOrdenResponseDto> {
    // TODO: Implementar lógica completa de evaluación de orden
    // Por ahora, esta es una implementación básica esqueleto

    // Crear orden
    const orden = new Orden({
      id: this.generateOrderId(),
      numeroOrden: request.numeroOrden,
      proveedor: request.proveedor,
      montoTotal: request.montoTotal,
      moneda: request.moneda,
      comprador: request.comprador,
      departamento: request.departamento,
      clase: request.clase,
      marca: request.marca,
      division: request.division,
      countryId: request.countryId,
      comentarios: request.comentarios,
      estado: EstadoOrden.PENDIENTE_APROBACION,
      tipoAprobacion: TipoAprobacion.AUTOMATICA, // TODO: Determinar basado en reglas
    });

    // TODO: Obtener mes actual del sistema
    const mesActual = this.getCurrentFiscalMonth();

    // Buscar OTB disponible
    const otb = await this.otbRepository.findByClaveAgrupacion(
      request.countryId,
      request.division,
      request.departamento,
      request.clase,
      request.marca,
      request.comprador,
      mesActual,
    );

    if (!otb) {
      // TODO: Definir comportamiento cuando no hay OTB
      // Por ahora, marcamos como requiere aprobación manual
      orden.tipoAprobacion = TipoAprobacion.MANUAL;
      orden.marcarEnProceso();
      await this.ordenRepository.save(orden);

      // TODO: Crear ticket en Jira
      const jiraTicket = await this.jiraService.crearTicketParaOrden(orden, 'No se encontró OTB disponible');

      return {
        success: true,
        ordenId: orden.id,
        numeroOrden: orden.numeroOrden,
        requiereAprobacion: true,
        tipoAprobacion: 'MANUAL',
        estado: orden.estado,
        razon: 'No se encontró presupuesto OTB para esta combinación',
        message: 'Orden requiere aprobación manual. Se creó ticket en Jira.',
        jiraTicketId: jiraTicket.id,
        jiraTicketKey: jiraTicket.ticketKey,
      };
    }

    // Verificar presupuesto disponible
    const presupuestoSuficiente = otb.tienePresupuestoDisponible(request.montoTotal);

    if (presupuestoSuficiente) {
      // TODO: Aprobar automáticamente si cumple todas las reglas
      orden.aprobar('SYSTEM', 'Aprobación automática - Presupuesto disponible');
      await this.ordenRepository.save(orden);

      return {
        success: true,
        ordenId: orden.id,
        numeroOrden: orden.numeroOrden,
        requiereAprobacion: false,
        tipoAprobacion: 'AUTOMATICA',
        estado: orden.estado,
        razon: 'Presupuesto OTB suficiente',
        otbDisponible: otb.otbDisponible,
        otbRequerido: request.montoTotal,
        presupuestoSuficiente: true,
        message: 'Orden aprobada automáticamente',
      };
    } else {
      // Requiere aprobación manual
      orden.tipoAprobacion = TipoAprobacion.MANUAL;
      orden.marcarEnProceso();
      await this.ordenRepository.save(orden);

      // TODO: Crear ticket en Jira
      const jiraTicket = await this.jiraService.crearTicketParaOrden(
        orden,
        `Presupuesto insuficiente. Disponible: ${otb.otbDisponible}, Requerido: ${request.montoTotal}`,
      );

      return {
        success: true,
        ordenId: orden.id,
        numeroOrden: orden.numeroOrden,
        requiereAprobacion: true,
        tipoAprobacion: 'MANUAL',
        estado: orden.estado,
        razon: 'Presupuesto OTB insuficiente',
        otbDisponible: otb.otbDisponible,
        otbRequerido: request.montoTotal,
        presupuestoSuficiente: false,
        message: 'Orden requiere aprobación manual. Se creó ticket en Jira.',
        jiraTicketId: jiraTicket.id,
        jiraTicketKey: jiraTicket.ticketKey,
      };
    }
  }

  private generateOrderId(): string {
    // TODO: Implementar generación de ID único
    return `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private getCurrentFiscalMonth(): string {
    // TODO: Implementar lógica de calendario fiscal
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  async obtenerOrdenesPendientes(): Promise<Orden[]> {
    return this.ordenRepository.findPendientes();
  }

  // TODO Tarea #16-17: Implementar métodos de aprobación/rechazo
  // - obtenerOrden(id: string)
  // - aprobarOrden(id: string, aprobadorId: string)
  // - rechazarOrden(id: string, aprobadorId: string, razon: string)
}
