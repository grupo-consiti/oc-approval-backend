import { DefaultNamingStrategy, NamingStrategyInterface } from 'typeorm';

/**
 * Oracle Naming Strategy sin comillas dobles
 * Usa los nombres tal cual están definidos en las entidades (sin procesamiento)
 * Oracle convertirá automáticamente los identificadores sin comillas a UPPERCASE
 */
export class OracleNamingStrategy extends DefaultNamingStrategy implements NamingStrategyInterface {

  tableName(className: string, customName: string): string {
    // Usar el nombre customizado si existe, sino usar el className tal cual
    return customName || className;
  }

  columnName(propertyName: string, customName: string, embeddedPrefixes: string[]): string {
    // Usar el nombre customizado si existe, sino usar el propertyName tal cual
    return customName || propertyName;
  }

  relationName(propertyName: string): string {
    return propertyName;
  }

  joinColumnName(relationName: string, referencedColumnName: string): string {
    return relationName + '_' + referencedColumnName;
  }

  joinTableName(
    firstTableName: string,
    secondTableName: string,
    firstPropertyName: string,
    secondPropertyName: string,
  ): string {
    return firstTableName + '_' + secondTableName;
  }

  joinTableColumnName(tableName: string, propertyName: string, columnName?: string): string {
    return tableName + '_' + (columnName || propertyName);
  }

  classTableInheritanceParentColumnName(
    parentTableName: any,
    parentTableIdPropertyName: any,
  ): string {
    return parentTableName + '_' + parentTableIdPropertyName;
  }

  eagerJoinRelationAlias(alias: string, propertyPath: string): string {
    return alias + '__' + propertyPath.replace('.', '_');
  }
}
