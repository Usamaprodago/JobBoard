import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import * as fs from 'fs';

async function bootstrap() {
  // Ensure uploads directory exists
  if (!fs.existsSync('./uploads/resumes')) {
    fs.mkdirSync('./uploads/resumes', { recursive: true });
  }

  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  await app.listen(process.env.PORT ?? 3002);
  console.log(`Server running on http://localhost:${process.env.PORT ?? 3002}`);
}
void bootstrap();
