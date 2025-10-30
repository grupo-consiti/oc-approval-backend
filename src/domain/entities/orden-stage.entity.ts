import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('ALS_POAPRV_ORDER_STAGE')
export class OrdenStage {
  @PrimaryGeneratedColumn({
    name: 'ID',
    type: 'number'
  })
  id?: number;

  @Column({ name: 'ORDER_NO', type: 'varchar', length: 30, unique: true })
  orderNo: string;

  @Column({ name: 'BUYER', type: 'varchar', length: 100, nullable: true })
  buyer?: string;

  @Column({ name: 'ORIGIN_COUNTRY_ID', type: 'varchar', length: 3, nullable: true })
  originCountryId?: string;

  @Column({ name: 'DIVISION', type: 'varchar', length: 4, nullable: true })
  division?: string;

  @Column({ name: 'DEPT', type: 'varchar', length: 4, nullable: true })
  dept?: string;

  @Column({ name: 'CLASS', type: 'varchar', length: 4, nullable: true })
  class?: string;

  @Column({ name: 'BRAND', type: 'varchar', length: 50, nullable: true })
  brand?: string;

  @Column({ name: 'SUPPLIER', type: 'varchar', length: 10, nullable: true })
  supplier?: string;

  @Column({ name: 'SUBMIT_DATE', type: 'date', nullable: true })
  submitDate?: Date;

  @Column({ name: 'NOT_BEFORE_DATE', type: 'date', nullable: true })
  notBeforeDate?: Date;

  @Column({ name: 'NOT_AFTER_DATE', type: 'date', nullable: true })
  notAfterDate?: Date;

  @Column({ name: 'OTB_EOD_DATE', type: 'date', nullable: true })
  otbEodDate?: Date;

  @Column({ name: 'RETAIL_VALUE', type: 'decimal', precision: 15, scale: 2, nullable: true })
  retailValue?: number;

  @Column({ name: 'COST_VALUE', type: 'decimal', precision: 15, scale: 2, nullable: true })
  costValue?: number;

  @Column({ name: 'TOTAL_UNITS', type: 'number', nullable: true })
  totalUnits?: number;

  @Column({ name: 'INITIAL_MARKUP', type: 'decimal', precision: 5, scale: 2, nullable: true })
  initialMarkup?: number;

  @Column({
    name: 'STATUS',
    type: 'varchar',
    length: 20,
    default: 'PENDING'
  })
  status: string;

  @Column({ name: 'APPROVAL_TYPE', type: 'varchar', length: 30, nullable: true })
  approvalType?: string;

  @Column({ name: 'APPROVER_ASSIGNED', type: 'varchar', length: 100, nullable: true })
  approverAssigned?: string;

  @Column({ name: 'JIRA_TICKET_ID', type: 'varchar', length: 50, nullable: true })
  jiraTicketId?: string;

  @Column({ name: 'OTB_ASSIGNED_VALUE', type: 'decimal', precision: 15, scale: 2, nullable: true })
  otbAssignedValue?: number;

  @Column({ name: 'OTB_PERCENT_USED', type: 'decimal', precision: 5, scale: 2, nullable: true })
  otbPercentUsed?: number;

  @Column({ name: 'APPROVAL_DATE', type: 'date', nullable: true })
  approvalDate?: Date;

  @Column({ name: 'APPROVAL_USER', type: 'varchar', length: 100, nullable: true })
  approvalUser?: string;

  @Column({ name: 'NOTIFIED', type: 'varchar', length: 1, default: 'N' })
  notified: string;

  @CreateDateColumn({ name: 'CREATE_DATE', type: 'date' })
  createDate?: Date;

  @Column({ name: 'ORDER_TYPE', type: 'varchar', length: 1, nullable: true })
  orderType?: string;

  constructor(data?: Partial<OrdenStage>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}
