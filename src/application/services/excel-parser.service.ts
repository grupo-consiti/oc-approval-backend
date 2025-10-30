import { Injectable, BadRequestException } from '@nestjs/common';
import * as XLSX from 'xlsx';

export interface ParsedOTBRow {
  countryId: string;
  division: string;
  buyer: string;
  dept: string;
  class: string;
  brand: string;
  fiscalMonth: string;
  planBop: number;
  planEop: number;
  planSales: number;
  planRec: number;
  planMkd: number;
  realBop: number;
  realEop: number;
  realSales: number;
  realRec: number;
  realMkd: number;
  retailValue?: number;
  onOrderAmount?: number;
  receiptAmount?: number;
  otbMesAnterior?: number;
}

export interface ExcelValidationError {
  row: number;
  field: string;
  message: string;
  value?: any;
}

@Injectable()
export class ExcelParserService {
  // Mapeo de columnas Excel (español) a nombres internos
  private readonly COLUMN_MAP = {
    'País': 'COUNTRY_ID',
    'Division': 'DIVISION',
    'Comprador': 'BUYER',
    'DEPT': 'DEPT',
    'CLASE': 'CLASS',
    'MARCA': 'BRAND',
    'Meses ': 'FISCAL_MONTH',
    'Plnr Wf BOP $': 'PLAN_BOP',
    'Plnr Wf EOP $': 'PLAN_EOP',
    'Plnr Wf Ttl Sales $': 'PLAN_SALES',
    'Plnr Wf Rec $': 'PLAN_REC',
    'Plnr Wf Ttl MkD $': 'PLAN_MKD',
    'Lp BOP $': 'REAL_BOP',
    'Lp EOP $': 'REAL_EOP',
    'Lp Ttl Sales $': 'REAL_SALES',
    'Lp Rec $': 'REAL_REC',
    'Lp Ttl MkD $': 'REAL_MKD',
    'Valor retail': 'RETAIL_VALUE',
    'On order $': 'ON_ORDER_AMOUNT',
    'Recibo $': 'RECEIPT_AMOUNT',
  };

  private readonly REQUIRED_COLUMNS = [
    'País',
    'Division',
    'Comprador',
    'DEPT',
    'CLASE',
    'MARCA',
    'Meses ',
    'Plnr Wf BOP $',
    'Plnr Wf EOP $',
    'Plnr Wf Ttl Sales $',
    'Plnr Wf Rec $',
    'Plnr Wf Ttl MkD $',
    'Lp BOP $',
    'Lp EOP $',
    'Lp Ttl Sales $',
    'Lp Rec $',
    'Lp Ttl MkD $',
  ];

  async parseOTBExcel(buffer: Buffer): Promise<{
    data: ParsedOTBRow[];
    errors: ExcelValidationError[];
  }> {
    try {
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];

      if (!sheetName) {
        throw new BadRequestException('El archivo Excel no contiene hojas');
      }

      const worksheet = workbook.Sheets[sheetName];
      const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);

      if (jsonData.length === 0) {
        throw new BadRequestException('El archivo Excel está vacío');
      }

      // Validar columnas requeridas
      this.validateRequiredColumns(jsonData[0]);

      const parsedData: ParsedOTBRow[] = [];
      const errors: ExcelValidationError[] = [];

      jsonData.forEach((row, index) => {
        const rowNumber = index + 2; // +2 porque Excel empieza en 1 y tiene header
        const validationErrors = this.validateRow(row, rowNumber);

        if (validationErrors.length > 0) {
          errors.push(...validationErrors);
        } else {
          parsedData.push(this.mapRowToOTB(row));
        }
      });

      return { data: parsedData, errors };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Error al parsear el archivo Excel: ${error.message}`,
      );
    }
  }

  private validateRequiredColumns(firstRow: any): void {
    const columns = Object.keys(firstRow);
    const missingColumns = this.REQUIRED_COLUMNS.filter(
      (col) => !columns.includes(col),
    );

    if (missingColumns.length > 0) {
      throw new BadRequestException(
        `Faltan las siguientes columnas requeridas: ${missingColumns.join(', ')}`,
      );
    }
  }

  private validateRow(row: any, rowNumber: number): ExcelValidationError[] {
    const errors: ExcelValidationError[] = [];

    // Validar campos de texto
    if (!row['País'] || String(row['País']).trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'País',
        message: 'El campo País es requerido',
        value: row['País'],
      });
    }

    if (!row['Division'] || String(row['Division']).trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'Division',
        message: 'El campo Division es requerido',
        value: row['Division'],
      });
    }

    if (!row['Comprador'] || String(row['Comprador']).trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'Comprador',
        message: 'El campo Comprador es requerido',
        value: row['Comprador'],
      });
    }

    if (!row['DEPT'] || String(row['DEPT']).trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'DEPT',
        message: 'El campo DEPT es requerido',
        value: row['DEPT'],
      });
    }

    // CLASE y MARCA pueden ser 0, no son requeridos como no-vacío

    // Validar fiscal month (formato "25-Jan")
    if (!row['Meses '] || String(row['Meses ']).trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'Meses ',
        message: 'El campo Meses es requerido',
        value: row['Meses '],
      });
    }

    // Validar campos numéricos
    const numericFields = [
      'Plnr Wf BOP $',
      'Plnr Wf EOP $',
      'Plnr Wf Ttl Sales $',
      'Plnr Wf Rec $',
      'Plnr Wf Ttl MkD $',
      'Lp BOP $',
      'Lp EOP $',
      'Lp Ttl Sales $',
      'Lp Rec $',
      'Lp Ttl MkD $',
    ];

    numericFields.forEach((field) => {
      if (row[field] === null || row[field] === undefined || row[field] === '') {
        errors.push({
          row: rowNumber,
          field,
          message: `El campo ${field} es requerido`,
          value: row[field],
        });
      } else if (isNaN(Number(row[field]))) {
        errors.push({
          row: rowNumber,
          field,
          message: `El campo ${field} debe ser numérico`,
          value: row[field],
        });
      }
    });

    return errors;
  }

  private mapRowToOTB(row: any): ParsedOTBRow {
    // Extraer códigos de campos que tienen formato "CODIGO - DESCRIPCION"
    const extractCode = (value: string | number, maxLength?: number): string => {
      if (typeof value === 'number') return String(value);
      const str = String(value).trim();
      const match = str.match(/^(\S+)\s*-/);
      const code = match ? match[1] : str;
      return maxLength ? code.substring(0, maxLength) : code;
    };

    // Convertir mes de formato "25-Jan" a "2025-01"
    const convertMonth = (monthStr: string): string => {
      const monthMap: { [key: string]: string } = {
        'Jan': '01', 'Feb': '02', 'Mar': '03', 'Apr': '04',
        'May': '05', 'Jun': '06', 'Jul': '07', 'Aug': '08',
        'Sep': '09', 'Oct': '10', 'Nov': '11', 'Dec': '12'
      };

      const parts = monthStr.trim().split('-');
      if (parts.length === 2) {
        const year = '20' + parts[0];
        const month = monthMap[parts[1]];
        if (month) {
          return `${year}-${month}`;
        }
      }
      return monthStr;
    };

    return {
      countryId: String(row['País']).trim().substring(0, 3),
      division: extractCode(row['Division'], 4),
      buyer: extractCode(row['Comprador'], 100),
      dept: extractCode(row['DEPT'], 4),
      class: extractCode(row['CLASE'] || '0', 4),
      brand: extractCode(row['MARCA'] || '0', 50),
      fiscalMonth: convertMonth(row['Meses ']),
      planBop: Number(row['Plnr Wf BOP $']) || 0,
      planEop: Number(row['Plnr Wf EOP $']) || 0,
      planSales: Number(row['Plnr Wf Ttl Sales $']) || 0,
      planRec: Number(row['Plnr Wf Rec $']) || 0,
      planMkd: Number(row['Plnr Wf Ttl MkD $']) || 0,
      realBop: Number(row['Lp BOP $']) || 0,
      realEop: Number(row['Lp EOP $']) || 0,
      realSales: Number(row['Lp Ttl Sales $']) || 0,
      realRec: Number(row['Lp Rec $']) || 0,
      realMkd: Number(row['Lp Ttl MkD $']) || 0,
      retailValue: row['Valor retail'] ? Number(row['Valor retail']) : 0,
      onOrderAmount: row['On order $'] ? Number(row['On order $']) : 0,
      receiptAmount: row['Recibo $'] ? Number(row['Recibo $']) : 0,
      otbMesAnterior: undefined, // Este campo se calcula después
    };
  }
}
