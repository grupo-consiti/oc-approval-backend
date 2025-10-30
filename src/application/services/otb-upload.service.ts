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

      savedUpload.totalRecords = data.length;

      if (errors.length > 0) {
        savedUpload.failedRecords = errors.length;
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
          message: `Se encontraron ${errors.length} errores de validación`,
        };
      }

      // Validar que todos los registros sean del mismo mes
      const invalidMonths = data.filter((row) => row.fiscalMonth !== uploadMonth);
      if (invalidMonths.length > 0) {
        const error: ExcelValidationError = {
          row: 0,
          field: 'FISCAL_MONTH',
          message: `El archivo contiene registros de meses diferentes al mes de carga (${uploadMonth})`,
        };
        savedUpload.marcarComoError([error]);
        await this.otbUploadRepository.update(savedUpload);

        return {
          success: false,
          uploadId: savedUpload.id,
          fileName: savedUpload.fileName,
          uploadMonth: savedUpload.uploadMonth,
          totalRecords: savedUpload.totalRecords,
          successRecords: 0,
          failedRecords: data.length,
          status: savedUpload.status,
          errors: [error],
          message: 'El mes fiscal de los registros no coincide con el mes de carga',
        };
      }

      // Eliminar registros existentes del mes
      await this.otbMonthlyRepository.deleteByFiscalMonth(uploadMonth);

      // Insertar nuevos registros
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
        otb.otbMesAnterior = row.otbMesAnterior;
        otb.uploadUser = uploadUser;
        otb.sourceFile = file.originalname;

        // Ejecutar cálculos
        otb.ejecutarCalculos();

        return otb;
      });

      await this.otbMonthlyRepository.saveMany(otbEntities);

      savedUpload.successRecords = data.length;
      savedUpload.marcarComoCompletado();
      await this.otbUploadRepository.update(savedUpload);

      return {
        success: true,
        uploadId: savedUpload.id,
        fileName: savedUpload.fileName,
        uploadMonth: savedUpload.uploadMonth,
        totalRecords: savedUpload.totalRecords,
        successRecords: savedUpload.successRecords,
        failedRecords: savedUpload.failedRecords,
        status: savedUpload.status,
        message: `Se cargaron exitosamente ${savedUpload.successRecords} registros`,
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
