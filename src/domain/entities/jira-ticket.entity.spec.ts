import { JiraTicket, EstadoTicket, PrioridadTicket } from './jira-ticket.entity';

describe('JiraTicket Entity', () => {
  let ticket: JiraTicket;

  beforeEach(() => {
    ticket = new JiraTicket({
      id: 'TKT-001',
      ticketKey: 'XSP-123',
      ordenId: 'ORD-001',
      numeroOrden: 'PO-12345',
      resumen: 'Aprobación OC PO-12345',
      descripcion: 'Orden de compra requiere aprobación',
      reportadoPor: 'juan.perez@example.com',
      urlTicket: 'https://jira.example.com/browse/XSP-123',
    });
  });

  describe('constructor', () => {
    it('debe crear un ticket con todos los campos asignados', () => {
      expect(ticket.id).toBe('TKT-001');
      expect(ticket.ticketKey).toBe('XSP-123');
      expect(ticket.ordenId).toBe('ORD-001');
      expect(ticket.numeroOrden).toBe('PO-12345');
      expect(ticket.resumen).toBe('Aprobación OC PO-12345');
      expect(ticket.descripcion).toBe('Orden de compra requiere aprobación');
      expect(ticket.reportadoPor).toBe('juan.perez@example.com');
      expect(ticket.urlTicket).toBe('https://jira.example.com/browse/XSP-123');
    });

    it('debe inicializar con estado ABIERTO por defecto', () => {
      expect(ticket.estado).toBe(EstadoTicket.ABIERTO);
    });

    it('debe inicializar con prioridad MEDIA por defecto', () => {
      expect(ticket.prioridad).toBe(PrioridadTicket.MEDIA);
    });

    it('debe inicializar fechas de creación y actualización', () => {
      expect(ticket.fechaCreacion).toBeInstanceOf(Date);
      expect(ticket.fechaActualizacion).toBeInstanceOf(Date);
    });

    it('debe inicializar arrays vacíos para comentarios y etiquetas', () => {
      const nuevoTicket = new JiraTicket({
        id: 'TKT-002',
        ticketKey: 'XSP-124',
        ordenId: 'ORD-002',
        numeroOrden: 'PO-67890',
        resumen: 'Test Ticket',
        descripcion: 'Test Description',
        reportadoPor: 'test@example.com',
        urlTicket: 'https://jira.example.com/browse/XSP-124',
      });

      expect(nuevoTicket.comentarios).toEqual([]);
      expect(nuevoTicket.etiquetas).toEqual([]);
    });

    it('debe permitir establecer estado y prioridad personalizados', () => {
      const ticketPersonalizado = new JiraTicket({
        id: 'TKT-003',
        ticketKey: 'XSP-125',
        ordenId: 'ORD-003',
        numeroOrden: 'PO-99999',
        resumen: 'Ticket Urgente',
        descripcion: 'Requiere atención inmediata',
        reportadoPor: 'urgente@example.com',
        urlTicket: 'https://jira.example.com/browse/XSP-125',
        estado: EstadoTicket.EN_PROGRESO,
        prioridad: PrioridadTicket.CRITICA,
      });

      expect(ticketPersonalizado.estado).toBe(EstadoTicket.EN_PROGRESO);
      expect(ticketPersonalizado.prioridad).toBe(PrioridadTicket.CRITICA);
    });
  });

  describe('actualizarEstado', () => {
    it('debe actualizar el estado del ticket', () => {
      ticket.actualizarEstado(EstadoTicket.EN_PROGRESO);

      expect(ticket.estado).toBe(EstadoTicket.EN_PROGRESO);
    });

    it('debe actualizar la fecha de actualización', () => {
      const fechaAntes = new Date(ticket.fechaActualizacion);

      // Pequeño delay para asegurar cambio de timestamp
      setTimeout(() => {
        ticket.actualizarEstado(EstadoTicket.RESUELTO);

        expect(ticket.fechaActualizacion.getTime()).toBeGreaterThan(fechaAntes.getTime());
      }, 10);
    });

    it('debe permitir todas las transiciones de estado', () => {
      // ABIERTO -> EN_PROGRESO
      ticket.actualizarEstado(EstadoTicket.EN_PROGRESO);
      expect(ticket.estado).toBe(EstadoTicket.EN_PROGRESO);

      // EN_PROGRESO -> RESUELTO
      ticket.actualizarEstado(EstadoTicket.RESUELTO);
      expect(ticket.estado).toBe(EstadoTicket.RESUELTO);

      // RESUELTO -> CERRADO
      ticket.actualizarEstado(EstadoTicket.CERRADO);
      expect(ticket.estado).toBe(EstadoTicket.CERRADO);
    });

    it('debe permitir reabrir un ticket cerrado', () => {
      ticket.actualizarEstado(EstadoTicket.CERRADO);
      ticket.actualizarEstado(EstadoTicket.ABIERTO);

      expect(ticket.estado).toBe(EstadoTicket.ABIERTO);
    });
  });

  describe('asignar', () => {
    it('debe asignar el ticket a un usuario', () => {
      const usuario = 'maria.lopez@example.com';

      ticket.asignar(usuario);

      expect(ticket.asignadoA).toBe(usuario);
    });

    it('debe actualizar la fecha de actualización al asignar', () => {
      const fechaAntes = new Date(ticket.fechaActualizacion);

      setTimeout(() => {
        ticket.asignar('carlos.garcia@example.com');

        expect(ticket.fechaActualizacion.getTime()).toBeGreaterThan(fechaAntes.getTime());
      }, 10);
    });

    it('debe permitir reasignar el ticket a otro usuario', () => {
      ticket.asignar('usuario1@example.com');
      expect(ticket.asignadoA).toBe('usuario1@example.com');

      ticket.asignar('usuario2@example.com');
      expect(ticket.asignadoA).toBe('usuario2@example.com');
    });
  });

  describe('agregarComentario', () => {
    it('debe agregar un comentario al ticket', () => {
      const comentario = 'Orden revisada, esperando aprobación de gerencia';

      ticket.agregarComentario(comentario);

      expect(ticket.comentarios).toContain(comentario);
      expect(ticket.comentarios).toHaveLength(1);
    });

    it('debe actualizar la fecha de actualización al agregar comentario', () => {
      const fechaAntes = new Date(ticket.fechaActualizacion);

      setTimeout(() => {
        ticket.agregarComentario('Nuevo comentario');

        expect(ticket.fechaActualizacion.getTime()).toBeGreaterThan(fechaAntes.getTime());
      }, 10);
    });

    it('debe permitir agregar múltiples comentarios', () => {
      ticket.agregarComentario('Primer comentario');
      ticket.agregarComentario('Segundo comentario');
      ticket.agregarComentario('Tercer comentario');

      expect(ticket.comentarios).toHaveLength(3);
      expect(ticket.comentarios[0]).toBe('Primer comentario');
      expect(ticket.comentarios[1]).toBe('Segundo comentario');
      expect(ticket.comentarios[2]).toBe('Tercer comentario');
    });

    it('debe preservar el orden de los comentarios', () => {
      const comentarios = [
        'Comentario inicial',
        'Actualización 1',
        'Actualización 2',
        'Comentario final',
      ];

      comentarios.forEach((c) => ticket.agregarComentario(c));

      expect(ticket.comentarios).toEqual(comentarios);
    });
  });

  describe('cambiarPrioridad', () => {
    it('debe cambiar la prioridad del ticket', () => {
      ticket.cambiarPrioridad(PrioridadTicket.ALTA);

      expect(ticket.prioridad).toBe(PrioridadTicket.ALTA);
    });

    it('debe actualizar la fecha de actualización al cambiar prioridad', () => {
      const fechaAntes = new Date(ticket.fechaActualizacion);

      setTimeout(() => {
        ticket.cambiarPrioridad(PrioridadTicket.CRITICA);

        expect(ticket.fechaActualizacion.getTime()).toBeGreaterThan(fechaAntes.getTime());
      }, 10);
    });

    it('debe permitir cambiar entre todas las prioridades', () => {
      ticket.cambiarPrioridad(PrioridadTicket.BAJA);
      expect(ticket.prioridad).toBe(PrioridadTicket.BAJA);

      ticket.cambiarPrioridad(PrioridadTicket.MEDIA);
      expect(ticket.prioridad).toBe(PrioridadTicket.MEDIA);

      ticket.cambiarPrioridad(PrioridadTicket.ALTA);
      expect(ticket.prioridad).toBe(PrioridadTicket.ALTA);

      ticket.cambiarPrioridad(PrioridadTicket.CRITICA);
      expect(ticket.prioridad).toBe(PrioridadTicket.CRITICA);
    });
  });

  describe('agregarEtiqueta', () => {
    it('debe agregar una etiqueta al ticket', () => {
      ticket.agregarEtiqueta('urgente');

      expect(ticket.etiquetas).toContain('urgente');
      expect(ticket.etiquetas).toHaveLength(1);
    });

    it('debe actualizar la fecha de actualización al agregar etiqueta', () => {
      const fechaAntes = new Date(ticket.fechaActualizacion);

      setTimeout(() => {
        ticket.agregarEtiqueta('nueva-etiqueta');

        expect(ticket.fechaActualizacion.getTime()).toBeGreaterThan(fechaAntes.getTime());
      }, 10);
    });

    it('no debe agregar etiquetas duplicadas', () => {
      ticket.agregarEtiqueta('orden-compra');
      ticket.agregarEtiqueta('orden-compra');
      ticket.agregarEtiqueta('orden-compra');

      expect(ticket.etiquetas).toHaveLength(1);
      expect(ticket.etiquetas.filter((e) => e === 'orden-compra')).toHaveLength(1);
    });

    it('debe permitir agregar múltiples etiquetas diferentes', () => {
      ticket.agregarEtiqueta('orden-compra');
      ticket.agregarEtiqueta('aprobacion');
      ticket.agregarEtiqueta('SV');
      ticket.agregarEtiqueta('urgente');

      expect(ticket.etiquetas).toHaveLength(4);
      expect(ticket.etiquetas).toContain('orden-compra');
      expect(ticket.etiquetas).toContain('aprobacion');
      expect(ticket.etiquetas).toContain('SV');
      expect(ticket.etiquetas).toContain('urgente');
    });
  });

  describe('estaAbierto', () => {
    it('debe retornar true cuando el estado es ABIERTO', () => {
      expect(ticket.estaAbierto()).toBe(true);
    });

    it('debe retornar false cuando el estado es EN_PROGRESO', () => {
      ticket.actualizarEstado(EstadoTicket.EN_PROGRESO);

      expect(ticket.estaAbierto()).toBe(false);
    });

    it('debe retornar false cuando el estado es RESUELTO', () => {
      ticket.actualizarEstado(EstadoTicket.RESUELTO);

      expect(ticket.estaAbierto()).toBe(false);
    });

    it('debe retornar false cuando el estado es CERRADO', () => {
      ticket.actualizarEstado(EstadoTicket.CERRADO);

      expect(ticket.estaAbierto()).toBe(false);
    });
  });

  describe('estaResuelto', () => {
    it('debe retornar true cuando el estado es RESUELTO', () => {
      ticket.actualizarEstado(EstadoTicket.RESUELTO);

      expect(ticket.estaResuelto()).toBe(true);
    });

    it('debe retornar true cuando el estado es CERRADO', () => {
      ticket.actualizarEstado(EstadoTicket.CERRADO);

      expect(ticket.estaResuelto()).toBe(true);
    });

    it('debe retornar false cuando el estado es ABIERTO', () => {
      expect(ticket.estaResuelto()).toBe(false);
    });

    it('debe retornar false cuando el estado es EN_PROGRESO', () => {
      ticket.actualizarEstado(EstadoTicket.EN_PROGRESO);

      expect(ticket.estaResuelto()).toBe(false);
    });
  });

  describe('flujo completo de ciclo de vida del ticket', () => {
    it('debe seguir el flujo completo desde creación hasta cierre', () => {
      // 1. Ticket creado - estado inicial ABIERTO
      expect(ticket.estado).toBe(EstadoTicket.ABIERTO);
      expect(ticket.estaAbierto()).toBe(true);
      expect(ticket.prioridad).toBe(PrioridadTicket.MEDIA);

      // 2. Se asigna a un analista
      ticket.asignar('analista@example.com');
      expect(ticket.asignadoA).toBe('analista@example.com');

      // 3. Agregar etiquetas
      ticket.agregarEtiqueta('orden-compra');
      ticket.agregarEtiqueta('SV');
      ticket.agregarEtiqueta('aprobacion');

      // 4. Cambiar a EN_PROGRESO cuando se empieza a trabajar
      ticket.actualizarEstado(EstadoTicket.EN_PROGRESO);
      expect(ticket.estado).toBe(EstadoTicket.EN_PROGRESO);
      expect(ticket.estaAbierto()).toBe(false);

      // 5. Agregar comentarios durante el proceso
      ticket.agregarComentario('Revisando presupuesto OTB');
      ticket.agregarComentario('Consultando con gerencia');
      expect(ticket.comentarios).toHaveLength(2);

      // 6. Se detecta urgencia, aumentar prioridad
      ticket.cambiarPrioridad(PrioridadTicket.ALTA);
      expect(ticket.prioridad).toBe(PrioridadTicket.ALTA);

      // 7. Reasignar a gerente para aprobación
      ticket.asignar('gerente@example.com');
      expect(ticket.asignadoA).toBe('gerente@example.com');

      // 8. Agregar comentario de aprobación
      ticket.agregarComentario('Orden aprobada por gerencia');

      // 9. Marcar como RESUELTO
      ticket.actualizarEstado(EstadoTicket.RESUELTO);
      expect(ticket.estado).toBe(EstadoTicket.RESUELTO);
      expect(ticket.estaResuelto()).toBe(true);

      // 10. Finalmente cerrar
      ticket.actualizarEstado(EstadoTicket.CERRADO);
      expect(ticket.estado).toBe(EstadoTicket.CERRADO);
      expect(ticket.estaResuelto()).toBe(true);

      // Verificar estado final
      expect(ticket.comentarios).toHaveLength(3);
      expect(ticket.etiquetas).toHaveLength(3);
      expect(ticket.asignadoA).toBe('gerente@example.com');
      expect(ticket.prioridad).toBe(PrioridadTicket.ALTA);
    });

    it('debe manejar el flujo de rechazo correctamente', () => {
      // Ticket se asigna y procesa
      ticket.asignar('revisor@example.com');
      ticket.actualizarEstado(EstadoTicket.EN_PROGRESO);
      ticket.agregarComentario('Revisando orden');

      // Se detecta problema
      ticket.cambiarPrioridad(PrioridadTicket.ALTA);
      ticket.agregarComentario('Presupuesto insuficiente');
      ticket.agregarComentario('Orden rechazada');

      // Se marca como resuelto (rechazado)
      ticket.actualizarEstado(EstadoTicket.RESUELTO);
      ticket.agregarEtiqueta('rechazado');

      expect(ticket.estaResuelto()).toBe(true);
      expect(ticket.etiquetas).toContain('rechazado');
      expect(ticket.comentarios[ticket.comentarios.length - 1]).toBe('Orden rechazada');
    });
  });
});
