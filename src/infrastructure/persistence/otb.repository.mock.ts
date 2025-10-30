import { Injectable } from '@nestjs/common';
import { IOTBRepository } from '../../domain/repositories/iotb.repository';
import { OTB } from '../../domain/entities/otb.entity';

@Injectable()
export class OTBRepositoryMock implements IOTBRepository {
  private otbs: Map<string, OTB> = new Map();

  async findByClaveAgrupacion(
    countryId: string,
    division: string,
    departamento: string,
    clase: string,
    marca: string,
    comprador: string,
    mesActual: string,
  ): Promise<OTB | null> {
    const clave = `${countryId}-${division}-${departamento}-${clase}-${marca}-${comprador}-${mesActual}`;
    return this.otbs.get(clave) || null;
  }

  async findByComprador(comprador: string, mesActual: string): Promise<OTB[]> {
    return Array.from(this.otbs.values()).filter(
      (otb) => otb.comprador === comprador && otb.mesActual === mesActual,
    );
  }

  async findByDepartamento(departamento: string, mesActual: string): Promise<OTB[]> {
    return Array.from(this.otbs.values()).filter(
      (otb) => otb.departamento === departamento && otb.mesActual === mesActual,
    );
  }

  async findByMes(mesActual: string): Promise<OTB[]> {
    return Array.from(this.otbs.values()).filter((otb) => otb.mesActual === mesActual);
  }

  async save(otb: OTB): Promise<OTB> {
    const clave = otb.getClaveAgrupacion() + '-' + otb.mesActual;
    this.otbs.set(clave, otb);
    return otb;
  }

  async update(otb: OTB): Promise<OTB> {
    const clave = otb.getClaveAgrupacion() + '-' + otb.mesActual;
    this.otbs.set(clave, otb);
    return otb;
  }
}
