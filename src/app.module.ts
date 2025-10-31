import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OracleNamingStrategy } from './infrastructure/database/oracle-naming-strategy';

// Entities
import { OTBMonthly } from './domain/entities/otb-monthly.entity';
import { OTBUpload } from './domain/entities/otb-upload.entity';
import { OrdenStage } from './domain/entities/orden-stage.entity';

// Repositories
import { REPOSITORY_TOKENS } from './domain/repositories/tokens';
import { OTBMonthlyRepository } from './infrastructure/persistence/otb-monthly.repository';
import { OTBUploadRepository } from './infrastructure/persistence/otb-upload.repository';
import { OrdenStageRepository } from './infrastructure/persistence/orden-stage.repository';
import { OrdenRepositoryMock } from './infrastructure/persistence/orden.repository.mock';
import { JiraTicketRepositoryMock } from './infrastructure/persistence/jira-ticket.repository.mock';
import { OTBRepositoryMock } from './infrastructure/persistence/otb.repository.mock';
import { AprobadorRepositoryMock } from './infrastructure/persistence/aprobador.repository.mock';

// Services
import { ExcelParserService } from './application/services/excel-parser.service';
import { OTBUploadService } from './application/services/otb-upload.service';
import { OrdenEvaluacionService } from './application/services/orden-evaluacion.service';
import { JiraService } from './application/services/jira.service';

// External clients
import { JiraRestClient } from './infrastructure/external/jira-rest.client';

// Controllers
import { OTBController } from './controllers/otb.controller';
import { OrdenController } from './controllers/orden.controller';
import { HealthController } from './controllers/health.controller';
import { WebhookController } from './controllers/webhook.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'oracle',
        host: configService.get<string>('DB_HOST', 'ordbstst.siman.com'),
        port: configService.get<number>('DB_PORT', 1521),
        username: configService.get<string>('DB_USERNAME', 'rms13'),
        password: configService.get<string>('DB_PASSWORD', ''),
        serviceName: configService.get<string>('DB_SERVICE_NAME', 'RMSTST'),
        entities: [OTBMonthly, OTBUpload, OrdenStage],
        synchronize: false,
        logging: configService.get<boolean>('DB_LOGGING', false),
        retryAttempts: 3,
        retryDelay: 3000,
        autoLoadEntities: true,
        // Usar NamingStrategy personalizada para Oracle (sin comillas dobles)
        namingStrategy: new OracleNamingStrategy(),
      }),
    }),
    TypeOrmModule.forFeature([OTBMonthly, OTBUpload, OrdenStage]),
  ],
  controllers: [OTBController, OrdenController, HealthController, WebhookController],
  providers: [
    // Application Services
    ExcelParserService,
    OTBUploadService,
    OrdenEvaluacionService,
    JiraService,

    // External Clients
    JiraRestClient,

    // Repository Providers - TypeORM
    {
      provide: REPOSITORY_TOKENS.OTB_MONTHLY_REPOSITORY,
      useClass: OTBMonthlyRepository,
    },
    {
      provide: REPOSITORY_TOKENS.OTB_UPLOAD_REPOSITORY,
      useClass: OTBUploadRepository,
    },

    // Repository Providers - TypeORM (Ordenes)
    {
      provide: REPOSITORY_TOKENS.ORDEN_REPOSITORY,
      useClass: OrdenStageRepository,
    },
    {
      provide: REPOSITORY_TOKENS.JIRA_TICKET_REPOSITORY,
      useClass: JiraTicketRepositoryMock,
    },
    {
      provide: REPOSITORY_TOKENS.OTB_REPOSITORY,
      useClass: OTBRepositoryMock,
    },
    {
      provide: REPOSITORY_TOKENS.APROBADOR_REPOSITORY,
      useClass: AprobadorRepositoryMock,
    },
  ],
})
export class AppModule {}
