import './core/config/load-env';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { json, urlencoded } from 'express';
import helmet from 'helmet';
import * as cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './core/filters/all-exceptions.filter';

function resolveAllowedCorsOrigins(): string[] {
  const raw = process.env.CORS_ORIGINS || process.env.CORS_ORIGIN || '';
  const envOrigins = raw
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  if (process.env.NODE_ENV === 'production') {
    if (envOrigins.length === 0 || envOrigins.includes('*')) {
      throw new Error(
        'CORS_ORIGINS (o CORS_ORIGIN) debe definir dominios explícitos sin "*" en producción.',
      );
    }
    return Array.from(new Set(envOrigins));
  }

  const devOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:3001',
    'http://localhost:4200',
    'http://localhost:5173',
  ];
  return Array.from(new Set([...envOrigins, ...devOrigins]));
}

async function bootstrap() {
  if (process.env.NODE_ENV === 'production') {
    const accessSecret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || '';
    const refreshSecret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || '';
    if (accessSecret.trim().length < 16 || refreshSecret.trim().length < 16) {
      throw new Error(
        'JWT_ACCESS_SECRET y JWT_REFRESH_SECRET (o JWT_SECRET >= 16 caracteres) son obligatorios en producción.',
      );
    }
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(json({ limit: '25mb' }));
  app.use(urlencoded({ extended: true, limit: '25mb' }));
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cookieParser());

  const allowedOrigins = resolveAllowedCorsOrigins();
  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origen bloqueado por política CORS: ${origin}`), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`AMIAS Backend is running on: http://localhost:${port}`);
}
bootstrap();
