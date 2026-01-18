import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ImportService } from './modules/import/import.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.enableCors();

  // Auto-import on first start if database is empty
  const importService = app.get(ImportService);
  await importService.autoImportIfEmpty();

  await app.listen(3002);
  console.log('Backend running on http://localhost:3002');
}

bootstrap();
