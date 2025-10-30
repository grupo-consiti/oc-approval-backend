import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { REPOSITORY_TOKENS } from '../../domain/repositories/tokens';
import { IOTBMonthlyRepository } from '../../domain/repositories/iotb-monthly.repository';
import { IOTBUploadRepository } from '../../domain/repositories/iotb-upload.repository';
import { OTBMonthly } from '../../domain/entities/otb-monthly.entity';
import { OTBUpload } from '../../domain/entities/otb-upload.entity';
import { ExcelParserService, ExcelValidationError } from './excel-parser.service';
import { UploadOTBResponseDto } from '../dto/upload-otb.dto';

@Injectable()
export class OTBUploadService {
  constructor(
    @Inject(REPOSITORY_TOKENS.OTB_MONTHLY_REPOSITORY)
    private readonly otbMonthlyRepository: IOTBMonthlyRepository,
    @Inject(REPOSITORY_TOKENS.OTB_UPLOAD_REPOSITORY)
    private readonly otbUploadRepository: IOTBUploadRepository,
    private readonly excelParserService: ExcelParserService,
  ) {}

  async uploadOTBExcel(
    file: Express.Multer.File,
    uploadMonth: string,
    uploadUser: string,
  ): Promise<UploadOTBResponseDto> {
    // Crear registro de upload
    const upload = new OTBUpload({
      fileName: file.originalname,
      uploadMonth,
      uploadUser,
      totalRecords: 0,
      successRecords: 0,
      failedRecords: 0,
      status: 'PROCESSING',
    });

    const savedUpload = await this.otbUploadRepository.save(upload);

    try {
      // Parsear Excel
      const { data, errors } = await this.excelParserService.parseOTBExcel(
        file.buffer,
      );

      savedUpload.totalRecords = data.length + errors.length;
      savedUpload.failedRecords = errors.length;

      // Si hay demasiados errores (más del 50%), rechazar todo
      if (errors.length > 0 && errors.length > data.length) {
        savedUpload.marcarComoError(errors);
        await this.otbUploadRepository.update(savedUpload);

        return {
          success: false,
          uploadId: savedUpload.id,
          fileName: savedUpload.fileName,
          uploadMonth: savedUpload.uploadMonth,
          totalRecords: savedUpload.totalRecords,
          successRecords: savedUpload.successRecords,
          failedRecords: savedUpload.failedRecords,
          status: savedUpload.status,
          errors,
          message: `Se encontraron demasiados errores de validación (${errors.length} de ${savedUpload.totalRecords})`,
        };
      }

      // Si hay errores, guardarlos para referencia pero continuar con registros válidos
      if (errors.length > 0) {
        savedUpload.errorsJson = JSON.stringify(errors);
      }

      // Si no hay datos válidos, marcar como error
      if (data.length === 0) {
        savedUpload.marcarComoError(errors);
        await this.otbUploadRepository.update(savedUpload);

        return {
          success: false,
          uploadId: savedUpload.id,
          fileName: savedUpload.fileName,
          uploadMonth: savedUpload.uploadMonth,
          totalRecords: savedUpload.totalRecords,
          successRecords: 0,
          failedRecords: savedUpload.failedRecords,
          status: savedUpload.status,
          errors,
          message: `No se encontraron registros válidos. Total de errores: ${errors.length}`,
        };
      }

      // Obtener meses únicos del archivo
      const uniqueMonths = [...new Set(data.map(row => row.fiscalMonth))];

      // Eliminar registros existentes de todos los meses que vienen en el archivo
      for (const month of uniqueMonths) {
        await this.otbMonthlyRepository.deleteByFiscalMonth(month);
      }

      // Insertar todos los registros válidos
      const otbEntities = data.map((row) => {
        const otb = new OTBMonthly();
        otb.countryId = row.countryId;
        otb.division = row.division;
        otb.buyer = row.buyer;
        otb.dept = row.dept;
        otb.class = row.class;
        otb.brand = row.brand;
        otb.fiscalMonth = row.fiscalMonth;
        otb.planBop = row.planBop;
        otb.planEop = row.planEop;
        otb.planSales = row.planSales;
        otb.planRec = row.planRec;
        otb.planMkd = row.planMkd;
        otb.realBop = row.realBop;
        otb.realEop = row.realEop;
        otb.realSales = row.realSales;
        otb.realRec = row.realRec;
        otb.realMkd = row.realMkd;
        otb.retailValue = row.retailValue;
        otb.onOrderAmount = row.onOrderAmount;
        otb.receiptAmount = row.receiptAmount;
        // otbMesAnterior se omite por ahora (no viene en Excel, se calculará después)
        otb.uploadUser = uploadUser;
        otb.sourceFile = file.originalname;

        // TEMPORAL: Cálculos omitidos para mejorar performance
        // Los campos calculados (otbAcumulado, reciboDisponible, otbDisponible)
        // se calcularán posteriormente cuando sea necesario
        // otb.ejecutarCalculos();

        return otb;
      });

      await this.otbMonthlyRepository.saveMany(otbEntities);

      savedUpload.successRecords = data.length;
      savedUpload.marcarComoCompletado();
      await this.otbUploadRepository.update(savedUpload);

      // Información sobre los meses cargados
      const mesesInfo = uniqueMonths.length > 1
        ? ` (${uniqueMonths.length} meses: ${uniqueMonths.sort().join(', ')})`
        : ` (mes: ${uniqueMonths[0]})`;

      const message = errors.length > 0
        ? `Carga completada: ${savedUpload.successRecords} registros exitosos${mesesInfo}. ${errors.length} filas omitidas por errores de validación.`
        : `Carga completada exitosamente: ${savedUpload.successRecords} registros${mesesInfo}`;

      return {
        success: true,
        uploadId: savedUpload.id,
        fileName: savedUpload.fileName,
        uploadMonth: savedUpload.uploadMonth,
        totalRecords: savedUpload.totalRecords,
        successRecords: savedUpload.successRecords,
        failedRecords: savedUpload.failedRecords,
        status: savedUpload.status,
        errors: errors.length > 0 ? errors : undefined,
        message,
      };
    } catch (error) {
      savedUpload.marcarComoError([
        {
          row: 0,
          field: 'GENERAL',
          message: error.message,
        },
      ]);
      await this.otbUploadRepository.update(savedUpload);

      throw new BadRequestException(
        `Error al procesar el archivo: ${error.message}`,
      );
    }
  }

  async getUploadHistory(limit: number = 10): Promise<OTBUpload[]> {
    return this.otbUploadRepository.findRecent(limit);
  }

  async getUploadById(id: number): Promise<OTBUpload> {
    const upload = await this.otbUploadRepository.findById(id);
    if (!upload) {
      throw new BadRequestException(`No se encontró el upload con ID ${id}`);
    }
    return upload;
  }

  async getUploadsByMonth(uploadMonth: string): Promise<OTBUpload[]> {
    return this.otbUploadRepository.findByUploadMonth(uploadMonth);
  }
}
