import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IOTBUploadRepository } from '../../domain/repositories/iotb-upload.repository';
import { OTBUpload } from '../../domain/entities/otb-upload.entity';

@Injectable()
export class OTBUploadRepository implements IOTBUploadRepository {
  constructor(
    @InjectRepository(OTBUpload)
    private readonly repository: Repository<OTBUpload>,
  ) {}

  async save(upload: OTBUpload): Promise<OTBUpload> {
    // Generar ID desde secuencia de Oracle si no existe
    if (!upload.id) {
      const result = await this.repository.query(
        'SELECT ALS_POAPRV_OTB_UPLOAD_SEQ.NEXTVAL AS "nextId" FROM DUAL'
      );
      upload.id = result[0].nextId;
    }

    return this.repository.save(upload);
  }

  async findById(id: number): Promise<OTBUpload | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByUploadMonth(uploadMonth: string): Promise<OTBUpload[]> {
    return this.repository.find({
      where: { uploadMonth },
      order: { uploadDate: 'DESC' },
    });
  }

  async findByStatus(status: 'PROCESSING' | 'COMPLETED' | 'ERROR'): Promise<OTBUpload[]> {
    return this.repository.find({
      where: { status },
      order: { uploadDate: 'DESC' },
    });
  }

  async findRecent(limit: number): Promise<OTBUpload[]> {
    // Usar query raw con ROWNUM para compatibilidad con Oracle antiguo
    const query = `
      SELECT * FROM (
        SELECT * FROM ALS_POAPRV_OTB_UPLOAD
        ORDER BY UPLOAD_DATE DESC
      ) WHERE ROWNUM <= :limit
    `;

    const results = await this.repository.query(query, [limit]);

    // Mapear resultados a entidades
    return results.map((row: any) => {
      const upload = new OTBUpload();
      upload.id = row.ID;
      upload.fileName = row.FILE_NAME;
      upload.uploadMonth = row.UPLOAD_MONTH;
      upload.totalRecords = row.TOTAL_RECORDS;
      upload.successRecords = row.SUCCESS_RECORDS;
      upload.failedRecords = row.FAILED_RECORDS;
      upload.uploadDate = row.UPLOAD_DATE;
      upload.uploadUser = row.UPLOAD_USER;
      upload.status = row.STATUS;
      upload.errorsJson = row.ERRORS_JSON;
      return upload;
    });
  }

  async findAll(): Promise<OTBUpload[]> {
    return this.repository.find({
      order: { uploadDate: 'DESC' },
    });
  }

  async update(upload: OTBUpload): Promise<OTBUpload> {
    return this.repository.save(upload);
  }

  async delete(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}
