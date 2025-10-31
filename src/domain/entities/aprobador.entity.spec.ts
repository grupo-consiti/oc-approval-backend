import { Aprobador, RolAprobador } from './aprobador.entity';

describe('Aprobador Entity', () => {
  let aprobador: Aprobador;

  beforeEach(() => {
    aprobador = new Aprobador({
      id: 'APR-001',
      nombre: 'Juan Gerente',
      email: 'juan.gerente@example.com',
      rol: RolAprobador.GERENTE_COMPRAS,
      departamentos: ['DEPT-001', 'DEPT-002'],
      divisiones: ['DIV-001'],
      countries: ['SV', 'GT'],
      limiteAprobacion: 100000,
    });
  });

  describe('constructor', () => {
    it('debe crear un aprobador con todos los campos asignados', () => {
      expect(aprobador.id).toBe('APR-001');
      expect(aprobador.nombre).toBe('Juan Gerente');
      expect(aprobador.email).toBe('juan.gerente@example.com');
      expect(aprobador.rol).toBe(RolAprobador.GERENTE_COMPRAS);
      expect(aprobador.limiteAprobacion).toBe(100000);
      expect(aprobador.activo).toBe(true);
    });

    it('debe crear un aprobador activo por defecto', () => {
      const nuevoAprobador = new Aprobador({
        id: 'APR-002',
        nombre: 'Maria Directora',
        email: 'maria@example.com',
        rol: RolAprobador.DIRECTOR_COMERCIAL,
      });

      expect(nuevoAprobador.activo).toBe(true);
    });

    it('debe inicializar arrays vacíos para departamentos, divisiones y countries si no se proporcionan', () => {
      const nuevoAprobador = new Aprobador({
        id: 'APR-003',
        nombre: 'Pedro CFO',
        email: 'pedro@example.com',
        rol: RolAprobador.CFO,
      });

      expect(nuevoAprobador.departamentos).toEqual([]);
      expect(nuevoAprobador.divisiones).toEqual([]);
      expect(nuevoAprobador.countries).toEqual([]);
    });
  });

  describe('puedeAprobar', () => {
    it('debe permitir aprobar cuando todos los criterios se cumplen', () => {
      const resultado = aprobador.puedeAprobar(50000, 'DEPT-001', 'DIV-001', 'SV');

      expect(resultado).toBe(true);
    });

    it('debe rechazar cuando el aprobador está inactivo', () => {
      aprobador.desactivar();

      const resultado = aprobador.puedeAprobar(50000, 'DEPT-001', 'DIV-001', 'SV');

      expect(resultado).toBe(false);
    });

    it('debe rechazar cuando el monto excede el límite de aprobación', () => {
      const resultado = aprobador.puedeAprobar(150000, 'DEPT-001', 'DIV-001', 'SV');

      expect(resultado).toBe(false);
    });

    it('debe permitir aprobar cuando el monto es igual al límite', () => {
      const resultado = aprobador.puedeAprobar(100000, 'DEPT-001', 'DIV-001', 'SV');

      expect(resultado).toBe(true);
    });

    it('debe rechazar cuando el departamento no está en la lista de permisos', () => {
      const resultado = aprobador.puedeAprobar(50000, 'DEPT-999', 'DIV-001', 'SV');

      expect(resultado).toBe(false);
    });

    it('debe rechazar cuando la división no está en la lista de permisos', () => {
      const resultado = aprobador.puedeAprobar(50000, 'DEPT-001', 'DIV-999', 'SV');

      expect(resultado).toBe(false);
    });

    it('debe rechazar cuando el país no está en la lista de permisos', () => {
      const resultado = aprobador.puedeAprobar(50000, 'DEPT-001', 'DIV-001', 'HN');

      expect(resultado).toBe(false);
    });

    it('debe permitir aprobar cualquier departamento cuando la lista está vacía', () => {
      aprobador.departamentos = [];

      const resultado = aprobador.puedeAprobar(50000, 'CUALQUIER-DEPT', 'DIV-001', 'SV');

      expect(resultado).toBe(true);
    });

    it('debe permitir aprobar cualquier división cuando la lista está vacía', () => {
      aprobador.divisiones = [];

      const resultado = aprobador.puedeAprobar(50000, 'DEPT-001', 'CUALQUIER-DIV', 'SV');

      expect(resultado).toBe(true);
    });

    it('debe permitir aprobar cualquier país cuando la lista está vacía', () => {
      aprobador.countries = [];

      const resultado = aprobador.puedeAprobar(50000, 'DEPT-001', 'DIV-001', 'CUALQUIER-PAIS');

      expect(resultado).toBe(true);
    });

    it('debe permitir aprobar sin límite cuando limiteAprobacion es undefined', () => {
      aprobador.limiteAprobacion = undefined;

      const resultado = aprobador.puedeAprobar(999999999, 'DEPT-001', 'DIV-001', 'SV');

      expect(resultado).toBe(true);
    });

    it('debe manejar correctamente múltiples departamentos autorizados', () => {
      expect(aprobador.puedeAprobar(50000, 'DEPT-001', 'DIV-001', 'SV')).toBe(true);
      expect(aprobador.puedeAprobar(50000, 'DEPT-002', 'DIV-001', 'SV')).toBe(true);
      expect(aprobador.puedeAprobar(50000, 'DEPT-003', 'DIV-001', 'SV')).toBe(false);
    });

    it('debe manejar correctamente múltiples países autorizados', () => {
      expect(aprobador.puedeAprobar(50000, 'DEPT-001', 'DIV-001', 'SV')).toBe(true);
      expect(aprobador.puedeAprobar(50000, 'DEPT-001', 'DIV-001', 'GT')).toBe(true);
      expect(aprobador.puedeAprobar(50000, 'DEPT-001', 'DIV-001', 'CR')).toBe(false);
    });
  });

  describe('métodos de validación de rol', () => {
    it('esComprador debe retornar true para rol COMPRADOR', () => {
      const comprador = new Aprobador({
        id: 'APR-COMP',
        nombre: 'Comprador Test',
        email: 'comprador@test.com',
        rol: RolAprobador.COMPRADOR,
      });

      expect(comprador.esComprador()).toBe(true);
      expect(comprador.esGerenteCompras()).toBe(false);
      expect(comprador.esDirectorComercial()).toBe(false);
      expect(comprador.esCFO()).toBe(false);
    });

    it('esGerenteCompras debe retornar true para rol GERENTE_COMPRAS', () => {
      expect(aprobador.esGerenteCompras()).toBe(true);
      expect(aprobador.esComprador()).toBe(false);
      expect(aprobador.esDirectorComercial()).toBe(false);
      expect(aprobador.esCFO()).toBe(false);
    });

    it('esDirectorComercial debe retornar true para rol DIRECTOR_COMERCIAL', () => {
      const director = new Aprobador({
        id: 'APR-DIR',
        nombre: 'Director Test',
        email: 'director@test.com',
        rol: RolAprobador.DIRECTOR_COMERCIAL,
      });

      expect(director.esDirectorComercial()).toBe(true);
      expect(director.esComprador()).toBe(false);
      expect(director.esGerenteCompras()).toBe(false);
      expect(director.esCFO()).toBe(false);
    });

    it('esCFO debe retornar true para rol CFO', () => {
      const cfo = new Aprobador({
        id: 'APR-CFO',
        nombre: 'CFO Test',
        email: 'cfo@test.com',
        rol: RolAprobador.CFO,
      });

      expect(cfo.esCFO()).toBe(true);
      expect(cfo.esComprador()).toBe(false);
      expect(cfo.esGerenteCompras()).toBe(false);
      expect(cfo.esDirectorComercial()).toBe(false);
    });
  });

  describe('activar y desactivar', () => {
    it('activar debe cambiar el estado a activo', () => {
      aprobador.desactivar();
      expect(aprobador.activo).toBe(false);

      aprobador.activar();
      expect(aprobador.activo).toBe(true);
    });

    it('desactivar debe cambiar el estado a inactivo', () => {
      expect(aprobador.activo).toBe(true);

      aprobador.desactivar();
      expect(aprobador.activo).toBe(false);
    });

    it('un aprobador inactivo no puede aprobar', () => {
      aprobador.desactivar();

      const resultado = aprobador.puedeAprobar(50000, 'DEPT-001', 'DIV-001', 'SV');
      expect(resultado).toBe(false);
    });
  });

  describe('agregarDepartamento', () => {
    it('debe agregar un nuevo departamento', () => {
      aprobador.agregarDepartamento('DEPT-003');

      expect(aprobador.departamentos).toContain('DEPT-003');
      expect(aprobador.departamentos).toHaveLength(3);
    });

    it('no debe agregar departamentos duplicados', () => {
      aprobador.agregarDepartamento('DEPT-001');

      expect(aprobador.departamentos).toHaveLength(2);
      expect(aprobador.departamentos.filter((d) => d === 'DEPT-001')).toHaveLength(1);
    });

    it('debe permitir aprobar el nuevo departamento agregado', () => {
      aprobador.agregarDepartamento('DEPT-NEW');

      const resultado = aprobador.puedeAprobar(50000, 'DEPT-NEW', 'DIV-001', 'SV');
      expect(resultado).toBe(true);
    });
  });

  describe('agregarDivision', () => {
    it('debe agregar una nueva división', () => {
      aprobador.agregarDivision('DIV-002');

      expect(aprobador.divisiones).toContain('DIV-002');
      expect(aprobador.divisiones).toHaveLength(2);
    });

    it('no debe agregar divisiones duplicadas', () => {
      aprobador.agregarDivision('DIV-001');

      expect(aprobador.divisiones).toHaveLength(1);
      expect(aprobador.divisiones.filter((d) => d === 'DIV-001')).toHaveLength(1);
    });

    it('debe permitir aprobar la nueva división agregada', () => {
      aprobador.agregarDivision('DIV-NEW');

      const resultado = aprobador.puedeAprobar(50000, 'DEPT-001', 'DIV-NEW', 'SV');
      expect(resultado).toBe(true);
    });
  });

  describe('agregarCountry', () => {
    it('debe agregar un nuevo país', () => {
      aprobador.agregarCountry('CR');

      expect(aprobador.countries).toContain('CR');
      expect(aprobador.countries).toHaveLength(3);
    });

    it('no debe agregar países duplicados', () => {
      aprobador.agregarCountry('SV');

      expect(aprobador.countries).toHaveLength(2);
      expect(aprobador.countries.filter((c) => c === 'SV')).toHaveLength(1);
    });

    it('debe permitir aprobar el nuevo país agregado', () => {
      aprobador.agregarCountry('HN');

      const resultado = aprobador.puedeAprobar(50000, 'DEPT-001', 'DIV-001', 'HN');
      expect(resultado).toBe(true);
    });
  });

  describe('escenarios de negocio realistas', () => {
    it('debe manejar un flujo completo de jerarquía de aprobadores', () => {
      // Comprador - límite bajo, solo su departamento
      const comprador = new Aprobador({
        id: 'COMP-001',
        nombre: 'Comprador Junior',
        email: 'comprador@test.com',
        rol: RolAprobador.COMPRADOR,
        limiteAprobacion: 10000,
        departamentos: ['DEPT-001'],
        divisiones: ['DIV-001'],
        countries: ['SV'],
      });

      // Gerente - límite medio, varios departamentos
      const gerente = new Aprobador({
        id: 'GER-001',
        nombre: 'Gerente Compras',
        email: 'gerente@test.com',
        rol: RolAprobador.GERENTE_COMPRAS,
        limiteAprobacion: 100000,
        departamentos: ['DEPT-001', 'DEPT-002', 'DEPT-003'],
        divisiones: ['DIV-001'],
        countries: ['SV', 'GT'],
      });

      // CFO - sin límite, todos los departamentos
      const cfo = new Aprobador({
        id: 'CFO-001',
        nombre: 'CFO',
        email: 'cfo@test.com',
        rol: RolAprobador.CFO,
        departamentos: [],
        divisiones: [],
        countries: [],
      });

      // Orden de 5000 - puede aprobar comprador
      expect(comprador.puedeAprobar(5000, 'DEPT-001', 'DIV-001', 'SV')).toBe(true);
      expect(gerente.puedeAprobar(5000, 'DEPT-001', 'DIV-001', 'SV')).toBe(true);
      expect(cfo.puedeAprobar(5000, 'DEPT-001', 'DIV-001', 'SV')).toBe(true);

      // Orden de 50000 - solo gerente y CFO
      expect(comprador.puedeAprobar(50000, 'DEPT-001', 'DIV-001', 'SV')).toBe(false);
      expect(gerente.puedeAprobar(50000, 'DEPT-001', 'DIV-001', 'SV')).toBe(true);
      expect(cfo.puedeAprobar(50000, 'DEPT-001', 'DIV-001', 'SV')).toBe(true);

      // Orden de 200000 - solo CFO
      expect(comprador.puedeAprobar(200000, 'DEPT-001', 'DIV-001', 'SV')).toBe(false);
      expect(gerente.puedeAprobar(200000, 'DEPT-001', 'DIV-001', 'SV')).toBe(false);
      expect(cfo.puedeAprobar(200000, 'DEPT-001', 'DIV-001', 'SV')).toBe(true);
    });

    it('debe validar permisos por múltiples dimensiones simultáneamente', () => {
      // Caso válido: departamento correcto, división correcta, país correcto, monto dentro del límite
      expect(aprobador.puedeAprobar(50000, 'DEPT-001', 'DIV-001', 'SV')).toBe(true);

      // Caso inválido: todo correcto excepto el país
      expect(aprobador.puedeAprobar(50000, 'DEPT-001', 'DIV-001', 'CR')).toBe(false);

      // Caso inválido: todo correcto excepto el departamento
      expect(aprobador.puedeAprobar(50000, 'DEPT-999', 'DIV-001', 'SV')).toBe(false);

      // Caso inválido: todo correcto excepto el monto
      expect(aprobador.puedeAprobar(200000, 'DEPT-001', 'DIV-001', 'SV')).toBe(false);
    });
  });
});
