import { IsNotEmpty, IsNumber, IsString, IsOptional, Min } from 'class-validator';

export class EvaluarOrdenRequestDto {
  @IsNotEmpty({ message: 'El número de orden es requerido' })
  @IsString()
  numeroOrden: string;

  @IsNotEmpty({ message: 'El monto es requerido' })
  @IsNumber()
  @Min(0, { message: 'El monto debe ser positivo' })
  montoTotal: number;

  @IsNotEmpty({ message: 'La moneda es requerida' })
  @IsString()
  moneda: string;

  @IsNotEmpty({ message: 'El proveedor es requerido' })
  @IsString()
  proveedor: string;

  @IsNotEmpty({ message: 'El comprador es requerido' })
  @IsString()
  comprador: string;

  @IsNotEmpty({ message: 'El departamento es requerido' })
  @IsString()
  departamento: string;

  @IsNotEmpty({ message: 'La clase es requerida' })
  @IsString()
  clase: string;

  @IsNotEmpty({ message: 'La marca es requerida' })
  @IsString()
  marca: string;

  @IsNotEmpty({ message: 'La división es requerida' })
  @IsString()
  division: string;

  @IsNotEmpty({ message: 'El país es requerido' })
  @IsString()
  countryId: string;

  @IsOptional()
  @IsString()
  comentarios?: string;
}

export class EvaluarOrdenResponseDto {
  success: boolean;
  ordenId: string;
  numeroOrden: string;
  requiereAprobacion: boolean;
  tipoAprobacion: 'AUTOMATICA' | 'MANUAL';
  estado: string;
  razon: string;
  otbDisponible?: number;
  otbRequerido?: number;
  presupuestoSuficiente?: boolean;
  jiraTicketId?: string;
  jiraTicketKey?: string;
  message: string;
}

export class ConsultarOTBRequestDto {
  @IsNotEmpty({ message: 'El país es requerido' })
  @IsString()
  countryId: string;

  @IsNotEmpty({ message: 'La división es requerida' })
  @IsString()
  division: string;

  @IsNotEmpty({ message: 'El comprador es requerido' })
  @IsString()
  comprador: string;

  @IsNotEmpty({ message: 'El departamento es requerido' })
  @IsString()
  departamento: string;

  @IsNotEmpty({ message: 'La clase es requerida' })
  @IsString()
  clase: string;

  @IsNotEmpty({ message: 'La marca es requerida' })
  @IsString()
  marca: string;

  @IsNotEmpty({ message: 'El mes es requerido' })
  @IsString()
  mesActual: string;
}

export class ConsultarOTBResponseDto {
  found: boolean;
  otbDisponible?: number;
  otbAcumulado?: number;
  reciboDisponible?: number;
  onOrderAmount?: number;
  retailValue?: number;
  receiptAmount?: number;
  ultimaActualizacion?: Date;
  message?: string;
}
