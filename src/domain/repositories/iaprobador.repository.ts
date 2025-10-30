import { Aprobador, RolAprobador } from '../entities/aprobador.entity';

export interface IAprobadorRepository {
  save(aprobador: Aprobador): Promise<Aprobador>;
  findById(id: string): Promise<Aprobador | null>;
  findByEmail(email: string): Promise<Aprobador | null>;
  findByRol(rol: RolAprobador): Promise<Aprobador[]>;
  findActivos(): Promise<Aprobador[]>;
  findByDepartamento(departamento: string): Promise<Aprobador[]>;
  findByDivision(division: string): Promise<Aprobador[]>;
  findByCountry(country: string): Promise<Aprobador[]>;
  findAprobadoresParaOrden(
    monto: number,
    departamento: string,
    division: string,
    country: string,
  ): Promise<Aprobador[]>;
  update(aprobador: Aprobador): Promise<Aprobador>;
  delete(id: string): Promise<void>;
}
