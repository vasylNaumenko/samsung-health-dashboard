import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { ImportService } from './modules/import/import.service';
import { GlobalExceptionFilter } from './common/filters/http-exception.filter';
import { config } from './config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    transformOptions: { enableImplicitConversion: true },
  }));
  app.useGlobalFilters(new GlobalExceptionFilter());
  app.enableCors({
    origin: config.cors.origins,
    methods: config.cors.methods,
    allowedHeaders: config.cors.allowedHeaders,
  });

  // Auto-import on first start if database is empty
  const importService = app.get(ImportService);
  await importService.autoImportIfEmpty();

  await app.listen(config.port);
  console.log(`Backend running on http://localhost:${config.port}`);
}

bootstrap();
