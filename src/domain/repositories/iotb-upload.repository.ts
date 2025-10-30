import { OTBUpload } from '../entities/otb-upload.entity';

export interface IOTBUploadRepository {
  save(upload: OTBUpload): Promise<OTBUpload>;
  findById(id: number): Promise<OTBUpload | null>;
  findByUploadMonth(uploadMonth: string): Promise<OTBUpload[]>;
  findByStatus(status: 'PROCESSING' | 'COMPLETED' | 'ERROR'): Promise<OTBUpload[]>;
  findRecent(limit: number): Promise<OTBUpload[]>;
  findAll(): Promise<OTBUpload[]>;
  update(upload: OTBUpload): Promise<OTBUpload>;
  delete(id: number): Promise<void>;
}
