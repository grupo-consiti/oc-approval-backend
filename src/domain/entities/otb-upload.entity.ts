import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('ALS_POAPRV_OTB_UPLOAD')
export class OTBUpload {
  @PrimaryGeneratedColumn({
    name: 'ID',
    type: 'number'
  })
  id: number;

  @Column({ name: 'FILE_NAME', length: 500 })
  fileName: string;

  @Column({ name: 'UPLOAD_MONTH', length: 7 })
  uploadMonth: string;

  @Column({ name: 'TOTAL_RECORDS', type: 'number' })
  totalRecords: number;

  @Column({ name: 'SUCCESS_RECORDS', type: 'number' })
  successRecords: number;

  @Column({ name: 'FAILED_RECORDS', type: 'number' })
  failedRecords: number;

  @Column({ name: 'UPLOAD_DATE', type: 'date', default: () => 'SYSDATE' })
  uploadDate: Date;

  @Column({ name: 'UPLOAD_USER', length: 100 })
  uploadUser: string;

  @Column({ name: 'STATUS', length: 20, default: 'PROCESSING' })
  status: 'PROCESSING' | 'COMPLETED' | 'ERROR';

  @Column({ name: 'ERRORS_JSON', type: 'clob', nullable: true })
  errorsJson: string;

  constructor(data?: Partial<OTBUpload>) {
    if (data) {
      Object.assign(this, data);
    }
  }

  marcarComoCompletado(): void {
    this.status = 'COMPLETED';
  }

  marcarComoError(errores: any[]): void {
    this.status = 'ERROR';
    this.errorsJson = JSON.stringify(errores);
  }

  registrarExito(): void {
    this.successRecords++;
  }

  registrarFallo(): void {
    this.failedRecords++;
  }
}
