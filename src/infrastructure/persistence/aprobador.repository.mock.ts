import { Injectable } from '@nestjs/common';
import { IAprobadorRepository } from '../../domain/repositories/iaprobador.repository';
import { Aprobador, RolAprobador } from '../../domain/entities/aprobador.entity';

@Injectable()
export class AprobadorRepositoryMock implements IAprobadorRepository {
  private aprobadores: Map<string, Aprobador> = new Map();

  constructor() {
    // Inicializar con datos de prueba
    this.seedData();
  }

  private seedData(): void {
    const aprobador1 = new Aprobador({
      id: '1',
      nombre: 'Juan Pérez',
      email: 'juan.perez@example.com',
      rol: RolAprobador.GERENTE_COMPRAS,
      departamentos: ['1001', '1002'],
      divisiones: ['01', '02'],
      countries: ['SV', 'GT'],
      activo: true,
      limiteAprobacion: 100000,
    });

    const aprobador2 = new Aprobador({
      id: '2',
      nombre: 'María González',
      email: 'maria.gonzalez@example.com',
      rol: RolAprobador.DIRECTOR_COMERCIAL,
      departamentos: [],
      divisiones: [],
      countries: ['SV', 'GT', 'HN'],
      activo: true,
      limiteAprobacion: 500000,
    });

    this.aprobadores.set(aprobador1.id, aprobador1);
    this.aprobadores.set(aprobador2.id, aprobador2);
  }

  async save(aprobador: Aprobador): Promise<Aprobador> {
    this.aprobadores.set(aprobador.id, aprobador);
    return aprobador;
  }

  async findById(id: string): Promise<Aprobador | null> {
    return this.aprobadores.get(id) || null;
  }

  async findByEmail(email: string): Promise<Aprobador | null> {
    for (const aprobador of this.aprobadores.values()) {
      if (aprobador.email === email) {
        return aprobador;
      }
    }
    return null;
  }

  async findByRol(rol: RolAprobador): Promise<Aprobador[]> {
    return Array.from(this.aprobadores.values()).filter((a) => a.rol === rol);
  }

  async findActivos(): Promise<Aprobador[]> {
    return Array.from(this.aprobadores.values()).filter((a) => a.activo);
  }

  async findByDepartamento(departamento: string): Promise<Aprobador[]> {
    return Array.from(this.aprobadores.values()).filter(
      (a) => a.activo && (a.departamentos.length === 0 || a.departamentos.includes(departamento)),
    );
  }

  async findByDivision(division: string): Promise<Aprobador[]> {
    return Array.from(this.aprobadores.values()).filter(
      (a) => a.activo && (a.divisiones.length === 0 || a.divisiones.includes(division)),
    );
  }

  async findByCountry(country: string): Promise<Aprobador[]> {
    return Array.from(this.aprobadores.values()).filter(
      (a) => a.activo && (a.countries.length === 0 || a.countries.includes(country)),
    );
  }

  async findAprobadoresParaOrden(
    monto: number,
    departamento: string,
    division: string,
    country: string,
  ): Promise<Aprobador[]> {
    return Array.from(this.aprobadores.values()).filter((a) =>
      a.puedeAprobar(monto, departamento, division, country),
    );
  }

  async update(aprobador: Aprobador): Promise<Aprobador> {
    this.aprobadores.set(aprobador.id, aprobador);
    return aprobador;
  }

  async delete(id: string): Promise<void> {
    this.aprobadores.delete(id);
  }
}
