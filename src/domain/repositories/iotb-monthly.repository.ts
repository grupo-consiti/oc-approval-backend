import { OTBMonthly } from '../entities/otb-monthly.entity';

export interface IOTBMonthlyRepository {
  save(otb: OTBMonthly): Promise<OTBMonthly>;
  saveMany(otbs: OTBMonthly[]): Promise<OTBMonthly[]>;
  findByFiscalMonth(fiscalMonth: string): Promise<OTBMonthly[]>;
  findByFiscalMonthAndFilters(
    fiscalMonth: string,
    filters: {
      countryId?: string;
      division?: string;
      buyer?: string;
      dept?: string;
      class?: string;
      brand?: string;
    },
  ): Promise<OTBMonthly[]>;
  findOne(
    countryId: string,
    division: string,
    buyer: string,
    dept: string,
    classValue: string,
    brand: string,
    fiscalMonth: string,
  ): Promise<OTBMonthly | null>;
  deleteByFiscalMonth(fiscalMonth: string): Promise<void>;
  count(): Promise<number>;
}
