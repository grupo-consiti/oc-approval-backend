import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IOTBMonthlyRepository } from '../../domain/repositories/iotb-monthly.repository';
import { OTBMonthly } from '../../domain/entities/otb-monthly.entity';

@Injectable()
export class OTBMonthlyRepository implements IOTBMonthlyRepository {
  constructor(
    @InjectRepository(OTBMonthly)
    private readonly repository: Repository<OTBMonthly>,
  ) {}

  async save(otb: OTBMonthly): Promise<OTBMonthly> {
    // Generar ID desde secuencia de Oracle si no existe
    if (!otb.id) {
      const result = await this.repository.query(
        'SELECT ALS_POAPRV_OTB_MONTHLY_SEQ.NEXTVAL AS "nextId" FROM DUAL'
      );
      otb.id = result[0].nextId;
    }

    return this.repository.save(otb);
  }

  async saveMany(otbs: OTBMonthly[]): Promise<OTBMonthly[]> {
    // Generar IDs para los que no tienen
    for (const otb of otbs) {
      if (!otb.id) {
        const result = await this.repository.query(
          'SELECT ALS_POAPRV_OTB_MONTHLY_SEQ.NEXTVAL AS "nextId" FROM DUAL'
        );
        otb.id = result[0].nextId;
      }
    }

    return this.repository.save(otbs);
  }

  async findByFiscalMonth(fiscalMonth: string): Promise<OTBMonthly[]> {
    return this.repository.find({
      where: { fiscalMonth },
    });
  }

  async findByFiscalMonthAndFilters(
    fiscalMonth: string,
    filters: {
      countryId?: string;
      division?: string;
      buyer?: string;
      dept?: string;
      class?: string;
      brand?: string;
    },
  ): Promise<OTBMonthly[]> {
    const where: any = { fiscalMonth };

    if (filters.countryId) where.countryId = filters.countryId;
    if (filters.division) where.division = filters.division;
    if (filters.buyer) where.buyer = filters.buyer;
    if (filters.dept) where.dept = filters.dept;
    if (filters.class) where.class = filters.class;
    if (filters.brand) where.brand = filters.brand;

    return this.repository.find({ where });
  }

  async findOne(
    countryId: string,
    division: string,
    buyer: string,
    dept: string,
    classValue: string,
    brand: string,
    fiscalMonth: string,
  ): Promise<OTBMonthly | null> {
    return this.repository.findOne({
      where: {
        countryId,
        division,
        buyer,
        dept,
        class: classValue,
        brand,
        fiscalMonth,
      },
    });
  }

  async deleteByFiscalMonth(fiscalMonth: string): Promise<void> {
    await this.repository.delete({ fiscalMonth });
  }

  async count(): Promise<number> {
    return this.repository.count();
  }
}
