import { OTB } from '../entities/otb.entity';

export interface IOTBRepository {
  findByClaveAgrupacion(
    countryId: string,
    division: string,
    departamento: string,
    clase: string,
    marca: string,
    comprador: string,
    mesActual: string,
  ): Promise<OTB | null>;
  findByComprador(comprador: string, mesActual: string): Promise<OTB[]>;
  findByDepartamento(departamento: string, mesActual: string): Promise<OTB[]>;
  findByMes(mesActual: string): Promise<OTB[]>;
  save(otb: OTB): Promise<OTB>;
  update(otb: OTB): Promise<OTB>;
}
