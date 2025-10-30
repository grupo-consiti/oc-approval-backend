import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('ALS_POAPRV_OTB_MONTHLY')
export class OTBMonthly {
  @PrimaryGeneratedColumn({
    name: 'ID',
    type: 'number'
  })
  id: number;

  @Column({ name: 'COUNTRY_ID', length: 3 })
  countryId: string;

  @Column({ name: 'DIVISION', length: 4 })
  division: string;

  @Column({ name: 'BUYER', length: 100 })
  buyer: string;

  @Column({ name: 'DEPT', length: 4 })
  dept: string;

  @Column({ name: 'CLASS', length: 4 })
  class: string;

  @Column({ name: 'BRAND', length: 50 })
  brand: string;

  @Column({ name: 'FISCAL_MONTH', length: 7 })
  fiscalMonth: string;

  // Campos PLAN
  @Column({ name: 'PLAN_BOP', type: 'number', precision: 15, scale: 2 })
  planBop: number;

  @Column({ name: 'PLAN_EOP', type: 'number', precision: 15, scale: 2 })
  planEop: number;

  @Column({ name: 'PLAN_SALES', type: 'number', precision: 15, scale: 2 })
  planSales: number;

  @Column({ name: 'PLAN_REC', type: 'number', precision: 15, scale: 2 })
  planRec: number;

  @Column({ name: 'PLAN_MKD', type: 'number', precision: 15, scale: 2 })
  planMkd: number;

  // Campos REAL/LP
  @Column({ name: 'REAL_BOP', type: 'number', precision: 15, scale: 2 })
  realBop: number;

  @Column({ name: 'REAL_EOP', type: 'number', precision: 15, scale: 2 })
  realEop: number;

  @Column({ name: 'REAL_SALES', type: 'number', precision: 15, scale: 2 })
  realSales: number;

  @Column({ name: 'REAL_REC', type: 'number', precision: 15, scale: 2 })
  realRec: number;

  @Column({ name: 'REAL_MKD', type: 'number', precision: 15, scale: 2 })
  realMkd: number;

  // Campos calculados
  @Column({ name: 'OTB_ACUMULADO', type: 'number', precision: 15, scale: 2, nullable: true })
  otbAcumulado: number;

  @Column({ name: 'RECIBO_DISPONIBLE', type: 'number', precision: 15, scale: 2, nullable: true })
  reciboDisponible: number;

  @Column({ name: 'OTB_DISPONIBLE', type: 'number', precision: 15, scale: 2, nullable: true })
  otbDisponible: number;

  // Campos del mes actual
  @Column({ name: 'RETAIL_VALUE', type: 'number', precision: 15, scale: 2, nullable: true })
  retailValue?: number;

  @Column({ name: 'ON_ORDER_AMOUNT', type: 'number', precision: 15, scale: 2, nullable: true })
  onOrderAmount?: number;

  @Column({ name: 'RECEIPT_AMOUNT', type: 'number', precision: 15, scale: 2, nullable: true })
  receiptAmount?: number;

  // Control
  @Column({ name: 'UPLOAD_DATE', type: 'date', default: () => 'SYSDATE' })
  uploadDate: Date;

  @Column({ name: 'UPLOAD_USER', type: 'varchar', length: 100, nullable: true })
  uploadUser?: string;

  @Column({ name: 'SOURCE_FILE', type: 'varchar', length: 500, nullable: true })
  sourceFile?: string;

  @Column({ name: 'OTB_MES_ANTERIOR', type: 'number', precision: 15, scale: 2, nullable: true })
  otbMesAnterior?: number;

  /**
   * Calcula el OTB acumulado según fórmula Excel
   * OTB ACUMULADO = plan_eop - real_bop - plan_sales + real_rec
   */
  calcularOTBAcumulado(): number {
    return this.planEop - this.realBop - this.planSales + this.realRec;
  }

  /**
   * Calcula el recibo disponible
   * RECIBO DISPONIBLE = OTB_MES_ANTERIOR - on_order_amount
   */
  calcularReciboDisponible(): number {
    return (this.otbMesAnterior || 0) - (this.onOrderAmount || 0);
  }

  /**
   * Calcula el OTB disponible
   * DISPONIBLE = MIN(otb_acumulado, recibo_disponible)
   */
  calcularOTBDisponible(): number {
    const acumulado = this.calcularOTBAcumulado();
    const recibo = this.calcularReciboDisponible();
    return Math.min(acumulado, recibo);
  }

  /**
   * Ejecuta todos los cálculos y actualiza los campos
   */
  ejecutarCalculos(): void {
    this.otbAcumulado = this.calcularOTBAcumulado();
    this.reciboDisponible = this.calcularReciboDisponible();
    this.otbDisponible = this.calcularOTBDisponible();
  }
}
