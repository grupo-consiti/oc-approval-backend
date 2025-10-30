import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';
import { QueryFailedError } from 'typeorm';

interface OracleError extends Error {
  errorNum?: number;
  code?: string;
  offset?: number;
}

@Catch(QueryFailedError)
export class DatabaseExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DatabaseExceptionFilter.name);

  catch(exception: QueryFailedError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    const oracleError = exception.driverError as OracleError;
    const errorCode = oracleError?.code || 'UNKNOWN';

    this.logger.error(
      `Database error [${errorCode}]: ${exception.message}`,
      exception.stack,
    );

    // Mapear errores comunes de Oracle a mensajes amigables
    const errorResponse = this.mapOracleError(oracleError, exception);

    response.status(errorResponse.statusCode).json({
      statusCode: errorResponse.statusCode,
      message: errorResponse.message,
      error: errorResponse.error,
      code: errorCode,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }

  private mapOracleError(
    oracleError: OracleError,
    exception: QueryFailedError,
  ): { statusCode: number; message: string; error: string } {
    const code = oracleError?.code;
    const errorNum = oracleError?.errorNum;

    switch (code) {
      case 'ORA-00001': // Unique constraint violation
        return {
          statusCode: HttpStatus.CONFLICT,
          message: 'El registro ya existe. Clave duplicada detectada.',
          error: 'Duplicate Entry',
        };

      case 'ORA-12899': // Value too large for column
        // Formato Oracle: "SCHEMA"."TABLE"."COLUMN"
        const columnMatch = exception.message.match(
          /column\s+"[^"]+"\."[^"]+"\."([^"]+)"/i,
        );
        const columnName = columnMatch ? columnMatch[1] : 'desconocido';
        const maxMatch = exception.message.match(/maximum:\s*(\d+)/);
        const actualMatch = exception.message.match(/actual:\s*(\d+)/);
        const max = maxMatch ? maxMatch[1] : '?';
        const actual = actualMatch ? actualMatch[1] : '?';

        return {
          statusCode: HttpStatus.BAD_REQUEST,
          message: `El valor para el campo '${columnName}' es demasiado largo. Máximo permitido: ${max} caracteres, recibido: ${actual} caracteres.`,
          error: 'Value Too Large',
        };

      case 'ORA-01400': // Cannot insert NULL
        const nullColumnMatch = exception.message.match(/"([^"]+)"\)/);
        const nullColumn = nullColumnMatch ? nullColumnMatch[1] : 'desconocido';
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          message: `El campo '${nullColumn}' es obligatorio y no puede estar vacío.`,
          error: 'Required Field Missing',
        };

      case 'ORA-02291': // Integrity constraint violated - parent key not found
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          message:
            'Referencia inválida. El registro relacionado no existe en la base de datos.',
          error: 'Foreign Key Violation',
        };

      case 'ORA-02292': // Integrity constraint violated - child record found
        return {
          statusCode: HttpStatus.CONFLICT,
          message:
            'No se puede eliminar el registro porque tiene registros dependientes asociados.',
          error: 'Foreign Key Constraint',
        };

      case 'ORA-00904': // Invalid identifier
        return {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Error de configuración: columna no encontrada en la base de datos.',
          error: 'Invalid Column',
        };

      case 'ORA-01017': // Invalid username/password
        return {
          statusCode: HttpStatus.SERVICE_UNAVAILABLE,
          message: 'Error de conexión a la base de datos. Contacte al administrador.',
          error: 'Database Connection Error',
        };

      case 'ORA-12154': // TNS: could not resolve the connect identifier
      case 'ORA-12514': // TNS: listener does not currently know of service
      case 'ORA-12541': // TNS: no listener
        return {
          statusCode: HttpStatus.SERVICE_UNAVAILABLE,
          message: 'Servicio de base de datos no disponible. Contacte al administrador.',
          error: 'Database Service Unavailable',
        };

      default:
        // Error genérico pero con más información
        return {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: `Error de base de datos: ${exception.message}`,
          error: 'Database Error',
        };
    }
  }
}
