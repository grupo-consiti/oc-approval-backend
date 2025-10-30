import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { DatabaseExceptionFilter } from './infrastructure/filters/database-exception.filter';
import * as oracledb from 'oracledb';
import * as os from 'os';

// Configurar Oracle Instant Client para modo Thick
const libDir =
  os.platform() === 'win32'
    ? 'C:\\app\\instantclient_19_21' // Windows development
    : process.env.IC_DIR || '/opt/oracle/instantclient_11_2'; // Linux

try {
  oracledb.initOracleClient({ libDir });
  console.log('Oracle Instant Client inicializado correctamente');
} catch (err) {
  console.error('Error al inicializar Oracle Instant Client:', err);
  console.log('Continuando sin conexión a base de datos...');
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Configurar CORS
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  });

  // Configurar prefijo global de API
  app.setGlobalPrefix('api');

  // Configurar pipes de validación
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Configurar filtros de excepción globales
  app.useGlobalFilters(new DatabaseExceptionFilter());

  // Configurar Swagger
  const config = new DocumentBuilder()
    .setTitle('OC Approval Backend')
    .setDescription('Sistema de Aprobación de Órdenes de Compra')
    .setVersion('1.0')
    .addTag('OTB', 'Endpoints para gestión de presupuesto OTB')
    .addTag('Órdenes', 'Endpoints para evaluación y aprobación de órdenes')
    .addTag('Health', 'Endpoints de salud del sistema')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   OC Approval Backend - Sistema de Aprobación de OC      ║
║                                                           ║
║   🚀 Server running on: http://localhost:${port}           ║
║   📚 API Documentation: http://localhost:${port}/api/docs  ║
║   🏥 Health Check: http://localhost:${port}/api/health     ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);
}

bootstrap();
