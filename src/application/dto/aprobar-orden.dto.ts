import { IsNotEmpty, IsString, IsOptional, IsEnum } from 'class-validator';

export enum AccionAprobacion {
  APROBAR = 'APROBAR',
  RECHAZAR = 'RECHAZAR',
}

export class AprobarOrdenRequestDto {
  @IsNotEmpty({ message: 'El ID de la orden es requerido' })
  @IsString()
  ordenId: string;

  @IsNotEmpty({ message: 'La acción es requerida' })
  @IsEnum(AccionAprobacion, { message: 'La acción debe ser APROBAR o RECHAZAR' })
  accion: AccionAprobacion;

  @IsNotEmpty({ message: 'El ID del aprobador es requerido' })
  @IsString()
  aprobadorId: string;

  @IsOptional()
  @IsString()
  comentarios?: string;

  @IsOptional()
  @IsString()
  razonRechazo?: string;
}

export class AprobarOrdenResponseDto {
  success: boolean;
  ordenId: string;
  numeroOrden: string;
  estado: string;
  aprobadorId: string;
  fechaAprobacion: Date;
  comentarios?: string;
  razonRechazo?: string;
  message: string;
}
