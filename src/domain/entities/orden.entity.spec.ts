import { Orden, EstadoOrden, TipoAprobacion } from './orden.entity';

describe('Orden Entity', () => {
  let orden: Orden;

  beforeEach(() => {
    orden = new Orden({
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
      comentarios: 'Orden de prueba',
    });
  });

  describe('constructor', () => {
    it('debe crear una orden con estado PENDIENTE_APROBACION por defecto', () => {
      const nuevaOrden = new Orden({
        id: 'ORD-002',
        numeroOrden: 'PO-67890',
        proveedor: 'Otro Proveedor',
        montoTotal: 30000,
        moneda: 'USD',
        comprador: 'Maria Lopez',
        departamento: 'DEPT-002',
        clase: 'CLASS-002',
        marca: 'BRAND-002',
        division: 'DIV-002',
        countryId: 'GT',
      });

      expect(nuevaOrden.estado).toBe(EstadoOrden.PENDIENTE_APROBACION);
      expect(nuevaOrden.fechaCreacion).toBeInstanceOf(Date);
    });

    it('debe crear una orden con todos los campos asignados correctamente', () => {
      expect(orden.id).toBe('ORD-001');
      expect(orden.numeroOrden).toBe('PO-12345');
      expect(orden.proveedor).toBe('Proveedor Test');
      expect(orden.montoTotal).toBe(50000);
      expect(orden.moneda).toBe('USD');
      expect(orden.comprador).toBe('Juan Perez');
      expect(orden.departamento).toBe('DEPT-001');
      expect(orden.comentarios).toBe('Orden de prueba');
    });
  });

  describe('aprobar', () => {
    it('debe aprobar una orden en estado PENDIENTE_APROBACION', () => {
      const aprobadorId = 'USER-001';
      const comentarios = 'Aprobado por presupuesto disponible';

      orden.aprobar(aprobadorId, comentarios);

      expect(orden.estado).toBe(EstadoOrden.APROBADA);
      expect(orden.aprobadorId).toBe(aprobadorId);
      expect(orden.comentarios).toBe(comentarios);
      expect(orden.fechaAprobacion).toBeInstanceOf(Date);
    });

    it('debe aprobar una orden en estado EN_PROCESO', () => {
      orden.marcarEnProceso();
      const aprobadorId = 'USER-002';

      orden.aprobar(aprobadorId);

      expect(orden.estado).toBe(EstadoOrden.APROBADA);
      expect(orden.aprobadorId).toBe(aprobadorId);
    });

    it('debe lanzar error al intentar aprobar una orden ya APROBADA', () => {
      orden.aprobar('USER-001');

      expect(() => {
        orden.aprobar('USER-002');
      }).toThrow('La orden no puede ser aprobada en su estado actual');
    });

    it('debe lanzar error al intentar aprobar una orden RECHAZADA', () => {
      orden.rechazar('USER-001', 'Presupuesto insuficiente');

      expect(() => {
        orden.aprobar('USER-002');
      }).toThrow('La orden no puede ser aprobada en su estado actual');
    });

    it('debe registrar la fecha de aprobación correctamente', () => {
      const antes = new Date();
      orden.aprobar('USER-001');
      const despues = new Date();

      expect(orden.fechaAprobacion).toBeDefined();
      expect(orden.fechaAprobacion!.getTime()).toBeGreaterThanOrEqual(antes.getTime());
      expect(orden.fechaAprobacion!.getTime()).toBeLessThanOrEqual(despues.getTime());
    });
  });

  describe('rechazar', () => {
    it('debe rechazar una orden en estado PENDIENTE_APROBACION', () => {
      const aprobadorId = 'USER-003';
      const razonRechazo = 'Presupuesto excedido';

      orden.rechazar(aprobadorId, razonRechazo);

      expect(orden.estado).toBe(EstadoOrden.RECHAZADA);
      expect(orden.aprobadorId).toBe(aprobadorId);
      expect(orden.razonRechazo).toBe(razonRechazo);
      expect(orden.fechaAprobacion).toBeInstanceOf(Date);
    });

    it('debe rechazar una orden en estado EN_PROCESO', () => {
      orden.marcarEnProceso();
      const aprobadorId = 'USER-004';
      const razon = 'Proveedor no autorizado';

      orden.rechazar(aprobadorId, razon);

      expect(orden.estado).toBe(EstadoOrden.RECHAZADA);
      expect(orden.razonRechazo).toBe(razon);
    });

    it('debe lanzar error al intentar rechazar una orden ya RECHAZADA', () => {
      orden.rechazar('USER-001', 'Primera razón');

      expect(() => {
        orden.rechazar('USER-002', 'Segunda razón');
      }).toThrow('La orden no puede ser rechazada en su estado actual');
    });

    it('debe lanzar error al intentar rechazar una orden ya APROBADA', () => {
      orden.aprobar('USER-001');

      expect(() => {
        orden.rechazar('USER-002', 'Intento de rechazo');
      }).toThrow('La orden no puede ser rechazada en su estado actual');
    });
  });

  describe('marcarEnProceso', () => {
    it('debe marcar una orden como EN_PROCESO desde PENDIENTE_APROBACION', () => {
      orden.marcarEnProceso();

      expect(orden.estado).toBe(EstadoOrden.EN_PROCESO);
    });

    it('debe lanzar error al intentar marcar como EN_PROCESO una orden APROBADA', () => {
      orden.aprobar('USER-001');

      expect(() => {
        orden.marcarEnProceso();
      }).toThrow('Solo las órdenes pendientes pueden ser marcadas en proceso');
    });

    it('debe lanzar error al intentar marcar como EN_PROCESO una orden RECHAZADA', () => {
      orden.rechazar('USER-001', 'Rechazada');

      expect(() => {
        orden.marcarEnProceso();
      }).toThrow('Solo las órdenes pendientes pueden ser marcadas en proceso');
    });

    it('debe lanzar error al intentar marcar como EN_PROCESO una orden ya EN_PROCESO', () => {
      orden.marcarEnProceso();

      expect(() => {
        orden.marcarEnProceso();
      }).toThrow('Solo las órdenes pendientes pueden ser marcadas en proceso');
    });
  });

  describe('asignarTicketJira', () => {
    it('debe asignar un ticket de Jira a la orden', () => {
      const ticketId = 'TKT-123';

      orden.asignarTicketJira(ticketId);

      expect(orden.jiraTicketId).toBe(ticketId);
    });

    it('debe permitir actualizar el ticket de Jira asignado', () => {
      orden.asignarTicketJira('TKT-001');
      orden.asignarTicketJira('TKT-002');

      expect(orden.jiraTicketId).toBe('TKT-002');
    });
  });

  describe('requiereAprobacionManual', () => {
    it('debe retornar true cuando el tipo de aprobación es MANUAL', () => {
      orden.tipoAprobacion = TipoAprobacion.MANUAL;

      expect(orden.requiereAprobacionManual()).toBe(true);
    });

    it('debe retornar false cuando el tipo de aprobación es AUTOMATICA', () => {
      orden.tipoAprobacion = TipoAprobacion.AUTOMATICA;

      expect(orden.requiereAprobacionManual()).toBe(false);
    });
  });

  describe('estaAprobada', () => {
    it('debe retornar true cuando la orden está APROBADA', () => {
      orden.aprobar('USER-001');

      expect(orden.estaAprobada()).toBe(true);
    });

    it('debe retornar false cuando la orden está PENDIENTE_APROBACION', () => {
      expect(orden.estaAprobada()).toBe(false);
    });

    it('debe retornar false cuando la orden está RECHAZADA', () => {
      orden.rechazar('USER-001', 'Rechazada');

      expect(orden.estaAprobada()).toBe(false);
    });
  });

  describe('estaRechazada', () => {
    it('debe retornar true cuando la orden está RECHAZADA', () => {
      orden.rechazar('USER-001', 'Presupuesto insuficiente');

      expect(orden.estaRechazada()).toBe(true);
    });

    it('debe retornar false cuando la orden está APROBADA', () => {
      orden.aprobar('USER-001');

      expect(orden.estaRechazada()).toBe(false);
    });

    it('debe retornar false cuando la orden está PENDIENTE_APROBACION', () => {
      expect(orden.estaRechazada()).toBe(false);
    });
  });

  describe('estaPendiente', () => {
    it('debe retornar true cuando la orden está PENDIENTE_APROBACION', () => {
      expect(orden.estaPendiente()).toBe(true);
    });

    it('debe retornar false cuando la orden está APROBADA', () => {
      orden.aprobar('USER-001');

      expect(orden.estaPendiente()).toBe(false);
    });

    it('debe retornar false cuando la orden está RECHAZADA', () => {
      orden.rechazar('USER-001', 'Rechazada');

      expect(orden.estaPendiente()).toBe(false);
    });

    it('debe retornar false cuando la orden está EN_PROCESO', () => {
      orden.marcarEnProceso();

      expect(orden.estaPendiente()).toBe(false);
    });
  });

  describe('flujo completo de aprobación', () => {
    it('debe seguir el flujo completo: creación -> en proceso -> aprobada', () => {
      // Estado inicial
      expect(orden.estado).toBe(EstadoOrden.PENDIENTE_APROBACION);
      expect(orden.estaPendiente()).toBe(true);

      // Marcar en proceso
      orden.marcarEnProceso();
      expect(orden.estado).toBe(EstadoOrden.EN_PROCESO);

      // Asignar ticket
      orden.asignarTicketJira('XSP-123');
      expect(orden.jiraTicketId).toBe('XSP-123');

      // Aprobar
      orden.aprobar('USER-MANAGER', 'Revisado y aprobado');
      expect(orden.estado).toBe(EstadoOrden.APROBADA);
      expect(orden.estaAprobada()).toBe(true);
      expect(orden.aprobadorId).toBe('USER-MANAGER');
    });

    it('debe seguir el flujo completo: creación -> en proceso -> rechazada', () => {
      // Estado inicial
      expect(orden.estaPendiente()).toBe(true);

      // Marcar en proceso
      orden.marcarEnProceso();
      orden.asignarTicketJira('XSP-124');

      // Rechazar
      orden.rechazar('USER-CFO', 'Excede límite presupuestario');
      expect(orden.estado).toBe(EstadoOrden.RECHAZADA);
      expect(orden.estaRechazada()).toBe(true);
      expect(orden.razonRechazo).toBe('Excede límite presupuestario');
    });
  });
});
