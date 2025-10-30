export enum RolAprobador {
  COMPRADOR = 'COMPRADOR',
  GERENTE_COMPRAS = 'GERENTE_COMPRAS',
  DIRECTOR_COMERCIAL = 'DIRECTOR_COMERCIAL',
  CFO = 'CFO',
}

export class Aprobador {
  id: string;
  nombre: string;
  email: string;
  rol: RolAprobador;
  departamentos: string[];
  divisiones: string[];
  countries: string[];
  activo: boolean;
  limiteAprobacion?: number;

  constructor(data: Partial<Aprobador>) {
    Object.assign(this, data);
    this.activo = data.activo !== undefined ? data.activo : true;
    this.departamentos = data.departamentos || [];
    this.divisiones = data.divisiones || [];
    this.countries = data.countries || [];
  }

  puedeAprobar(monto: number, departamento: string, division: string, country: string): boolean {
    if (!this.activo) {
      return false;
    }

    // Verificar límite de aprobación
    if (this.limiteAprobacion !== undefined && monto > this.limiteAprobacion) {
      return false;
    }

    // Verificar permisos por departamento
    if (this.departamentos.length > 0 && !this.departamentos.includes(departamento)) {
      return false;
    }

    // Verificar permisos por división
    if (this.divisiones.length > 0 && !this.divisiones.includes(division)) {
      return false;
    }

    // Verificar permisos por país
    if (this.countries.length > 0 && !this.countries.includes(country)) {
      return false;
    }

    return true;
  }

  esComprador(): boolean {
    return this.rol === RolAprobador.COMPRADOR;
  }

  esGerenteCompras(): boolean {
    return this.rol === RolAprobador.GERENTE_COMPRAS;
  }

  esDirectorComercial(): boolean {
    return this.rol === RolAprobador.DIRECTOR_COMERCIAL;
  }

  esCFO(): boolean {
    return this.rol === RolAprobador.CFO;
  }

  activar(): void {
    this.activo = true;
  }

  desactivar(): void {
    this.activo = false;
  }

  agregarDepartamento(departamento: string): void {
    if (!this.departamentos.includes(departamento)) {
      this.departamentos.push(departamento);
    }
  }

  agregarDivision(division: string): void {
    if (!this.divisiones.includes(division)) {
      this.divisiones.push(division);
    }
  }

  agregarCountry(country: string): void {
    if (!this.countries.includes(country)) {
      this.countries.push(country);
    }
  }
}
