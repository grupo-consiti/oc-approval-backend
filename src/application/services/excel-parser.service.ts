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
  private readonly REQUIRED_COLUMNS = [
    'COUNTRY_ID',
    'DIVISION',
    'BUYER',
    'DEPT',
    'CLASS',
    'BRAND',
    'FISCAL_MONTH',
    'PLAN_BOP',
    'PLAN_EOP',
    'PLAN_SALES',
    'PLAN_REC',
    'PLAN_MKD',
    'REAL_BOP',
    'REAL_EOP',
    'REAL_SALES',
    'REAL_REC',
    'REAL_MKD',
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
    if (!row.COUNTRY_ID || String(row.COUNTRY_ID).trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'COUNTRY_ID',
        message: 'El campo COUNTRY_ID es requerido',
        value: row.COUNTRY_ID,
      });
    }

    if (!row.DIVISION || String(row.DIVISION).trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'DIVISION',
        message: 'El campo DIVISION es requerido',
        value: row.DIVISION,
      });
    }

    if (!row.BUYER || String(row.BUYER).trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'BUYER',
        message: 'El campo BUYER es requerido',
        value: row.BUYER,
      });
    }

    if (!row.DEPT || String(row.DEPT).trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'DEPT',
        message: 'El campo DEPT es requerido',
        value: row.DEPT,
      });
    }

    if (!row.CLASS || String(row.CLASS).trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'CLASS',
        message: 'El campo CLASS es requerido',
        value: row.CLASS,
      });
    }

    if (!row.BRAND || String(row.BRAND).trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'BRAND',
        message: 'El campo BRAND es requerido',
        value: row.BRAND,
      });
    }

    // Validar fiscal month (formato YYYY-MM)
    if (!row.FISCAL_MONTH || String(row.FISCAL_MONTH).trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'FISCAL_MONTH',
        message: 'El campo FISCAL_MONTH es requerido',
        value: row.FISCAL_MONTH,
      });
    } else if (!/^\d{4}-\d{2}$/.test(String(row.FISCAL_MONTH))) {
      errors.push({
        row: rowNumber,
        field: 'FISCAL_MONTH',
        message: 'El formato de FISCAL_MONTH debe ser YYYY-MM',
        value: row.FISCAL_MONTH,
      });
    }

    // Validar campos numéricos
    const numericFields = [
      'PLAN_BOP',
      'PLAN_EOP',
      'PLAN_SALES',
      'PLAN_REC',
      'PLAN_MKD',
      'REAL_BOP',
      'REAL_EOP',
      'REAL_SALES',
      'REAL_REC',
      'REAL_MKD',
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
    return {
      countryId: String(row.COUNTRY_ID).trim(),
      division: String(row.DIVISION).trim(),
      buyer: String(row.BUYER).trim(),
      dept: String(row.DEPT).trim(),
      class: String(row.CLASS).trim(),
      brand: String(row.BRAND).trim(),
      fiscalMonth: String(row.FISCAL_MONTH).trim(),
      planBop: Number(row.PLAN_BOP),
      planEop: Number(row.PLAN_EOP),
      planSales: Number(row.PLAN_SALES),
      planRec: Number(row.PLAN_REC),
      planMkd: Number(row.PLAN_MKD),
      realBop: Number(row.REAL_BOP),
      realEop: Number(row.REAL_EOP),
      realSales: Number(row.REAL_SALES),
      realRec: Number(row.REAL_REC),
      realMkd: Number(row.REAL_MKD),
      retailValue: row.RETAIL_VALUE ? Number(row.RETAIL_VALUE) : undefined,
      onOrderAmount: row.ON_ORDER_AMOUNT ? Number(row.ON_ORDER_AMOUNT) : undefined,
      receiptAmount: row.RECEIPT_AMOUNT ? Number(row.RECEIPT_AMOUNT) : undefined,
      otbMesAnterior: row.OTB_MES_ANTERIOR ? Number(row.OTB_MES_ANTERIOR) : undefined,
    };
  }
}
