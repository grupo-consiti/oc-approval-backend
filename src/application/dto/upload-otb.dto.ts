import { IsNotEmpty, IsString, Length } from 'class-validator';

export class UploadOTBRequestDto {
  @IsNotEmpty({ message: 'El archivo es requerido' })
  file: Express.Multer.File;

  @IsNotEmpty({ message: 'El mes de carga es requerido' })
  @IsString()
  @Length(7, 7, { message: 'El mes debe tener formato YYYY-MM' })
  uploadMonth: string;

  @IsNotEmpty({ message: 'El usuario es requerido' })
  @IsString()
  uploadUser: string;
}

export class UploadOTBResponseDto {
  success: boolean;
  uploadId: number;
  fileName: string;
  uploadMonth: string;
  totalRecords: number;
  successRecords: number;
  failedRecords: number;
  status: 'PROCESSING' | 'COMPLETED' | 'ERROR';
  errors?: Array<{
    row: number;
    field: string;
    message: string;
    value?: any;
  }>;
  message?: string;
}

export class OTBUploadStatusDto {
  id: number;
  fileName: string;
  uploadMonth: string;
  totalRecords: number;
  successRecords: number;
  failedRecords: number;
  uploadDate: Date;
  uploadUser: string;
  status: 'PROCESSING' | 'COMPLETED' | 'ERROR';
  errorsJson?: string;
}
