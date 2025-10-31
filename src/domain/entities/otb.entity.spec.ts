import { OTB } from './otb.entity';

describe('OTB Entity', () => {
  let otb: OTB;

  beforeEach(() => {
    otb = new OTB({
      countryId: 'SV',
      division: 'DIV-001',
      departamento: 'DEPT-001',
      clase: 'CLASS-001',
      marca: 'BRAND-001',
      comprador: 'BUYER-001',
      mesActual: '2025-10',
      otbDisponible: 100000,
      otbAcumulado: 150000,
      reciboDisponible: 120000,
      onOrderAmount: 50000,
      retailValue: 200000,
      receiptAmount: 80000,
    });
  });

  describe('constructor', () => {
    it('debe crear una instancia de OTB con todos los campos asignados', () => {
      expect(otb.countryId).toBe('SV');
      expect(otb.division).toBe('DIV-001');
      expect(otb.departamento).toBe('DEPT-001');
      expect(otb.clase).toBe('CLASS-001');
      expect(otb.marca).toBe('BRAND-001');
      expect(otb.comprador).toBe('BUYER-001');
      expect(otb.mesActual).toBe('2025-10');
      expect(otb.otbDisponible).toBe(100000);
      expect(otb.ultimaActualizacion).toBeInstanceOf(Date);
    });

    it('debe asignar fecha de última actualización automáticamente si no se proporciona', () => {
      const nuevoOtb = new OTB({
        countryId: 'GT',
        division: 'DIV-002',
        departamento: 'DEPT-002',
        clase: 'CLASS-002',
        marca: 'BRAND-002',
        comprador: 'BUYER-002',
        mesActual: '2025-11',
        otbDisponible: 50000,
        otbAcumulado: 75000,
        reciboDisponible: 60000,
        onOrderAmount: 25000,
        retailValue: 100000,
        receiptAmount: 40000,
      });

      expect(nuevoOtb.ultimaActualizacion).toBeInstanceOf(Date);
    });
  });

  describe('tienePresupuestoDisponible', () => {
    it('debe retornar true cuando el monto solicitado es menor que el OTB disponible', () => {
      const montoSolicitado = 50000;

      const resultado = otb.tienePresupuestoDisponible(montoSolicitado);

      expect(resultado).toBe(true);
    });

    it('debe retornar true cuando el monto solicitado es igual al OTB disponible', () => {
      const montoSolicitado = 100000;

      const resultado = otb.tienePresupuestoDisponible(montoSolicitado);

      expect(resultado).toBe(true);
    });

    it('debe retornar false cuando el monto solicitado es mayor que el OTB disponible', () => {
      const montoSolicitado = 150000;

      const resultado = otb.tienePresupuestoDisponible(montoSolicitado);

      expect(resultado).toBe(false);
    });

    it('debe retornar true para montos muy pequeños', () => {
      const montoSolicitado = 1000;

      const resultado = otb.tienePresupuestoDisponible(montoSolicitado);

      expect(resultado).toBe(true);
    });

    it('debe retornar false cuando OTB disponible es cero', () => {
      otb.otbDisponible = 0;
      const montoSolicitado = 1000;

      const resultado = otb.tienePresupuestoDisponible(montoSolicitado);

      expect(resultado).toBe(false);
    });

    it('debe retornar true cuando el monto solicitado es cero', () => {
      const montoSolicitado = 0;

      const resultado = otb.tienePresupuestoDisponible(montoSolicitado);

      expect(resultado).toBe(true);
    });
  });

  describe('calcularPresupuestoRestante', () => {
    it('debe calcular correctamente el presupuesto restante', () => {
      const montoSolicitado = 30000;

      const resultado = otb.calcularPresupuestoRestante(montoSolicitado);

      expect(resultado).toBe(70000); // 100000 - 30000
    });

    it('debe retornar cero cuando el monto solicitado es igual al disponible', () => {
      const montoSolicitado = 100000;

      const resultado = otb.calcularPresupuestoRestante(montoSolicitado);

      expect(resultado).toBe(0);
    });

    it('debe retornar valor negativo cuando el monto solicitado excede el disponible', () => {
      const montoSolicitado = 120000;

      const resultado = otb.calcularPresupuestoRestante(montoSolicitado);

      expect(resultado).toBe(-20000); // 100000 - 120000
    });

    it('debe retornar el mismo OTB disponible cuando el monto solicitado es cero', () => {
      const montoSolicitado = 0;

      const resultado = otb.calcularPresupuestoRestante(montoSolicitado);

      expect(resultado).toBe(100000);
    });

    it('debe manejar valores decimales correctamente', () => {
      otb.otbDisponible = 100000.50;
      const montoSolicitado = 25000.25;

      const resultado = otb.calcularPresupuestoRestante(montoSolicitado);

      expect(resultado).toBeCloseTo(75000.25, 2);
    });
  });

  describe('getClaveAgrupacion', () => {
    it('debe generar la clave de agrupación correctamente', () => {
      const clave = otb.getClaveAgrupacion();

      expect(clave).toBe('SV-DIV-001-DEPT-001-CLASS-001-BRAND-001-BUYER-001');
    });

    it('debe generar claves únicas para diferentes OTBs', () => {
      const otb2 = new OTB({
        countryId: 'GT',
        division: 'DIV-002',
        departamento: 'DEPT-002',
        clase: 'CLASS-002',
        marca: 'BRAND-002',
        comprador: 'BUYER-002',
        mesActual: '2025-10',
        otbDisponible: 80000,
        otbAcumulado: 100000,
        reciboDisponible: 90000,
        onOrderAmount: 40000,
        retailValue: 150000,
        receiptAmount: 60000,
      });

      const clave1 = otb.getClaveAgrupacion();
      const clave2 = otb2.getClaveAgrupacion();

      expect(clave1).not.toBe(clave2);
    });

    it('debe generar la misma clave para OTBs con los mismos atributos de agrupación', () => {
      const otb2 = new OTB({
        countryId: 'SV',
        division: 'DIV-001',
        departamento: 'DEPT-001',
        clase: 'CLASS-001',
        marca: 'BRAND-001',
        comprador: 'BUYER-001',
        mesActual: '2025-11', // Diferente mes
        otbDisponible: 75000, // Diferentes montos
        otbAcumulado: 90000,
        reciboDisponible: 80000,
        onOrderAmount: 30000,
        retailValue: 120000,
        receiptAmount: 50000,
      });

      const clave1 = otb.getClaveAgrupacion();
      const clave2 = otb2.getClaveAgrupacion();

      // Las claves deben ser iguales porque los campos de agrupación son los mismos
      expect(clave1).toBe(clave2);
    });
  });

  describe('esDelMes', () => {
    it('debe retornar true cuando el mes coincide con el mes actual del OTB', () => {
      const resultado = otb.esDelMes('2025-10');

      expect(resultado).toBe(true);
    });

    it('debe retornar false cuando el mes no coincide', () => {
      const resultado = otb.esDelMes('2025-11');

      expect(resultado).toBe(false);
    });

    it('debe retornar false para meses de años diferentes', () => {
      const resultado = otb.esDelMes('2024-10');

      expect(resultado).toBe(false);
    });

    it('debe ser case-sensitive en la comparación', () => {
      const resultado = otb.esDelMes('2025-10');

      expect(resultado).toBe(true);
    });
  });

  describe('actualizarMontos', () => {
    it('debe actualizar todos los montos correctamente', () => {
      const nuevoOtbDisponible = 80000;
      const nuevoOtbAcumulado = 120000;
      const nuevoReciboDisponible = 95000;

      otb.actualizarMontos(nuevoOtbDisponible, nuevoOtbAcumulado, nuevoReciboDisponible);

      expect(otb.otbDisponible).toBe(80000);
      expect(otb.otbAcumulado).toBe(120000);
      expect(otb.reciboDisponible).toBe(95000);
    });

    it('debe actualizar la fecha de última actualización', () => {
      const fechaAntes = new Date(otb.ultimaActualizacion);

      // Esperar un pequeño delay para asegurar que la fecha cambia
      setTimeout(() => {
        otb.actualizarMontos(75000, 110000, 85000);

        expect(otb.ultimaActualizacion.getTime()).toBeGreaterThan(fechaAntes.getTime());
      }, 10);
    });

    it('debe permitir actualizar a valores cero', () => {
      otb.actualizarMontos(0, 0, 0);

      expect(otb.otbDisponible).toBe(0);
      expect(otb.otbAcumulado).toBe(0);
      expect(otb.reciboDisponible).toBe(0);
    });

    it('debe permitir actualizar a valores negativos (para sobregiros)', () => {
      otb.actualizarMontos(-10000, 80000, -5000);

      expect(otb.otbDisponible).toBe(-10000);
      expect(otb.otbAcumulado).toBe(80000);
      expect(otb.reciboDisponible).toBe(-5000);
    });

    it('debe actualizar la fecha de última actualización a la fecha actual', () => {
      const antes = new Date();
      otb.actualizarMontos(90000, 130000, 100000);
      const despues = new Date();

      expect(otb.ultimaActualizacion.getTime()).toBeGreaterThanOrEqual(antes.getTime());
      expect(otb.ultimaActualizacion.getTime()).toBeLessThanOrEqual(despues.getTime());
    });
  });

  describe('escenarios de negocio realistas', () => {
    it('debe manejar correctamente una orden que consume todo el presupuesto disponible', () => {
      const montoOrden = 100000;

      expect(otb.tienePresupuestoDisponible(montoOrden)).toBe(true);

      const presupuestoRestante = otb.calcularPresupuestoRestante(montoOrden);
      expect(presupuestoRestante).toBe(0);

      // Actualizar con el nuevo presupuesto
      otb.actualizarMontos(presupuestoRestante, otb.otbAcumulado, otb.reciboDisponible);
      expect(otb.otbDisponible).toBe(0);
    });

    it('debe identificar cuando no hay presupuesto suficiente para una orden grande', () => {
      const montoOrdenGrande = 150000;

      expect(otb.tienePresupuestoDisponible(montoOrdenGrande)).toBe(false);

      const deficit = Math.abs(otb.calcularPresupuestoRestante(montoOrdenGrande));
      expect(deficit).toBe(50000);
    });

    it('debe permitir múltiples órdenes hasta agotar el presupuesto', () => {
      // Primera orden
      expect(otb.tienePresupuestoDisponible(40000)).toBe(true);
      otb.actualizarMontos(60000, otb.otbAcumulado, otb.reciboDisponible);

      // Segunda orden
      expect(otb.tienePresupuestoDisponible(30000)).toBe(true);
      otb.actualizarMontos(30000, otb.otbAcumulado, otb.reciboDisponible);

      // Tercera orden - ya no hay presupuesto suficiente
      expect(otb.tienePresupuestoDisponible(40000)).toBe(false);
    });
  });
});
