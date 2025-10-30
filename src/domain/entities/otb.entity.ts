export class OTB {
  countryId: string;
  division: string;
  departamento: string;
  clase: string;
  marca: string;
  comprador: string;
  mesActual: string;
  otbDisponible: number;
  otbAcumulado: number;
  reciboDisponible: number;
  onOrderAmount: number;
  retailValue: number;
  receiptAmount: number;
  ultimaActualizacion: Date;

  constructor(data: Partial<OTB>) {
    Object.assign(this, data);
    this.ultimaActualizacion = data.ultimaActualizacion || new Date();
  }

  tienePresupuestoDisponible(monto: number): boolean {
    return this.otbDisponible >= monto;
  }

  calcularPresupuestoRestante(monto: number): number {
    return this.otbDisponible - monto;
  }

  getClaveAgrupacion(): string {
    return `${this.countryId}-${this.division}-${this.departamento}-${this.clase}-${this.marca}-${this.comprador}`;
  }

  esDelMes(mes: string): boolean {
    return this.mesActual === mes;
  }

  actualizarMontos(otbDisponible: number, otbAcumulado: number, reciboDisponible: number): void {
    this.otbDisponible = otbDisponible;
    this.otbAcumulado = otbAcumulado;
    this.reciboDisponible = reciboDisponible;
    this.ultimaActualizacion = new Date();
  }
}
