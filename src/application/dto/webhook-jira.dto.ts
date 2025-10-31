import { IsString, IsOptional, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTOs auxiliares para el webhook de Jira
 * Estos deben estar definidos ANTES de WebhookJiraDto para evitar referencias circulares
 */

export class JiraUserDto {
  @IsOptional()
  @IsString()
  displayName?: string;

  @IsOptional()
  @IsString()
  emailAddress?: string;

  @IsOptional()
  @IsString()
  accountId?: string;
}

export class JiraChangelogDto {
  @IsOptional()
  items?: Array<{
    field?: string;
    fieldtype?: string;
    from?: string;
    fromString?: string;
    to?: string;
    toString?: string;
  }>;
}

export class JiraIssueDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsOptional()
  @IsString()
  key?: string;

  @IsOptional()
  @IsObject()
  fields?: {
    summary?: string;
    status?: {
      name?: string;
      id?: string;
    };
    assignee?: {
      displayName?: string;
      emailAddress?: string;
    };
    customfield_10000?: string; // Número de orden (customizable)
    [key: string]: any;
  };
}

/**
 * DTO para webhooks de Jira
 * Soporta tanto el formato simplificado como el formato completo de Jira
 */
export class WebhookJiraDto {
  // Formato simplificado
  @IsOptional()
  @IsString()
  ticketKey?: string;

  @IsOptional()
  @IsString()
  nuevoEstado?: string;

  @IsOptional()
  @IsString()
  numeroOrden?: string;

  @IsOptional()
  @IsString()
  usuarioAprobador?: string;

  @IsOptional()
  @IsString()
  comentario?: string;

  // Formato completo de Jira (estructura real del webhook)
  @IsOptional()
  @IsString()
  webhookEvent?: string;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => JiraIssueDto)
  issue?: JiraIssueDto;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => JiraChangelogDto)
  changelog?: JiraChangelogDto;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => JiraUserDto)
  user?: JiraUserDto;

  @IsOptional()
  @IsString()
  timestamp?: string;
}

export class WebhookJiraResponseDto {
  success: boolean;
  message: string;
  ordenId?: string;
  ordenEstado?: string;
  ticketKey?: string;
}
