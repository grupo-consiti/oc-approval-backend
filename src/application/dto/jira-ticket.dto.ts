import { IsNotEmpty, IsString, IsOptional, IsEnum } from 'class-validator';

export enum PrioridadJira {
  BAJA = 'Low',
  MEDIA = 'Medium',
  ALTA = 'High',
  CRITICA = 'Highest',
}

export class CrearTicketJiraRequestDto {
  @IsNotEmpty({ message: 'El resumen es requerido' })
  @IsString()
  resumen: string;

  @IsNotEmpty({ message: 'La descripción es requerida' })
  @IsString()
  descripcion: string;

  @IsNotEmpty({ message: 'El proyecto es requerido' })
  @IsString()
  proyecto: string;

  @IsNotEmpty({ message: 'El tipo de issue es requerido' })
  @IsString()
  tipoIssue: string;

  @IsOptional()
  @IsEnum(PrioridadJira)
  prioridad?: PrioridadJira;

  @IsOptional()
  @IsString()
  asignadoA?: string;

  @IsOptional()
  etiquetas?: string[];

  @IsOptional()
  componentes?: string[];
}

export class CrearTicketJiraResponseDto {
  success: boolean;
  ticketId: string;
  ticketKey: string;
  urlTicket: string;
  message: string;
}

export class ActualizarTicketJiraRequestDto {
  @IsNotEmpty({ message: 'El ticket key es requerido' })
  @IsString()
  ticketKey: string;

  @IsOptional()
  @IsString()
  comentario?: string;

  @IsOptional()
  @IsString()
  estado?: string;

  @IsOptional()
  @IsString()
  asignadoA?: string;

  @IsOptional()
  @IsEnum(PrioridadJira)
  prioridad?: PrioridadJira;
}

export class ActualizarTicketJiraResponseDto {
  success: boolean;
  ticketKey: string;
  message: string;
}
