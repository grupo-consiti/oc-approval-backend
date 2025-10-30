import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseInterceptors,
  UploadedFile,
  ParseIntPipe,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody, ApiResponse } from '@nestjs/swagger';
import { OTBUploadService } from '../application/services/otb-upload.service';
import { UploadOTBResponseDto, OTBUploadStatusDto } from '../application/dto/upload-otb.dto';

@ApiTags('OTB')
@Controller('otb')
export class OTBController {
  constructor(private readonly otbUploadService: OTBUploadService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Cargar archivo Excel con datos OTB mensuales' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Archivo Excel con datos OTB',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        uploadMonth: {
          type: 'string',
          example: '2025-01',
        },
        uploadUser: {
          type: 'string',
          example: 'juan.perez',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Archivo procesado exitosamente',
    type: UploadOTBResponseDto,
  })
  async uploadOTB(
    @UploadedFile() file: Express.Multer.File,
    @Body('uploadMonth') uploadMonth: string,
    @Body('uploadUser') uploadUser: string,
  ): Promise<UploadOTBResponseDto> {
    if (!file) {
      throw new HttpException('No se proporcionó ningún archivo', HttpStatus.BAD_REQUEST);
    }

    if (!uploadMonth || !/^\d{4}-\d{2}$/.test(uploadMonth)) {
      throw new HttpException(
        'El mes de carga es requerido y debe tener formato YYYY-MM',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!uploadUser) {
      throw new HttpException('El usuario es requerido', HttpStatus.BAD_REQUEST);
    }

    return this.otbUploadService.uploadOTBExcel(file, uploadMonth, uploadUser);
  }

  @Get('uploads/history')
  @ApiOperation({ summary: 'Obtener historial de cargas' })
  @ApiResponse({
    status: 200,
    description: 'Historial de cargas',
    type: [OTBUploadStatusDto],
  })
  async getUploadHistory(@Query('limit', ParseIntPipe) limit: number = 10): Promise<OTBUploadStatusDto[]> {
    const uploads = await this.otbUploadService.getUploadHistory(limit);
    return uploads.map((upload) => ({
      id: upload.id,
      fileName: upload.fileName,
      uploadMonth: upload.uploadMonth,
      totalRecords: upload.totalRecords,
      successRecords: upload.successRecords,
      failedRecords: upload.failedRecords,
      uploadDate: upload.uploadDate,
      uploadUser: upload.uploadUser,
      status: upload.status,
      errorsJson: upload.errorsJson,
    }));
  }

  @Get('uploads/:id')
  @ApiOperation({ summary: 'Obtener detalles de una carga específica' })
  @ApiResponse({
    status: 200,
    description: 'Detalles de la carga',
    type: OTBUploadStatusDto,
  })
  async getUploadById(@Param('id', ParseIntPipe) id: number): Promise<OTBUploadStatusDto> {
    const upload = await this.otbUploadService.getUploadById(id);
    return {
      id: upload.id,
      fileName: upload.fileName,
      uploadMonth: upload.uploadMonth,
      totalRecords: upload.totalRecords,
      successRecords: upload.successRecords,
      failedRecords: upload.failedRecords,
      uploadDate: upload.uploadDate,
      uploadUser: upload.uploadUser,
      status: upload.status,
      errorsJson: upload.errorsJson,
    };
  }

  @Get('uploads/month/:month')
  @ApiOperation({ summary: 'Obtener cargas por mes' })
  @ApiResponse({
    status: 200,
    description: 'Cargas del mes especificado',
    type: [OTBUploadStatusDto],
  })
  async getUploadsByMonth(@Param('month') month: string): Promise<OTBUploadStatusDto[]> {
    if (!/^\d{4}-\d{2}$/.test(month)) {
      throw new HttpException('El mes debe tener formato YYYY-MM', HttpStatus.BAD_REQUEST);
    }

    const uploads = await this.otbUploadService.getUploadsByMonth(month);
    return uploads.map((upload) => ({
      id: upload.id,
      fileName: upload.fileName,
      uploadMonth: upload.uploadMonth,
      totalRecords: upload.totalRecords,
      successRecords: upload.successRecords,
      failedRecords: upload.failedRecords,
      uploadDate: upload.uploadDate,
      uploadUser: upload.uploadUser,
      status: upload.status,
      errorsJson: upload.errorsJson,
    }));
  }
}
