import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule } from '@nestjs/swagger';
import {
  BadRequestException,
  ClassSerializerInterceptor,
  ValidationPipe,
  Logger,
} from '@nestjs/common';
import { AllExceptionsFilter } from './config/all-exceptions.filter';
import {
  createSwaggerConfig,
  SWAGGER_CONFIG,
  SWAGGER_UI_OPTIONS,
} from './config/swagger.config';
import { SECURITY_HEADERS } from './config/security.headers.config';
import { debugMiddleware } from './config/debug.middleware';

const DEFAULT_PORT = 3000;
const logger = new Logger('Bootstrap');

/* ===================== GLOBAL CONFIG ===================== */

async function setupGlobalConfigurations(app: any) {
  app.useGlobalFilters(new AllExceptionsFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors: any[]) =>
        new BadRequestException({
          message: 'Validation failed',
          errors: errors.map((e) => ({
            property: e.property,
            constraints: e.constraints,
          })),
        }),
    }),
  );

  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  app.setGlobalPrefix(SWAGGER_CONFIG.GLOBAL_PREFIX);
}

/* ===================== SECURITY HEADERS ===================== */

function setupSecurityMiddleware(app: any) {
  app.use((req: any, res: any, next: any) => {
    res.removeHeader('X-Powered-By');
    res.removeHeader('Server');

    Object.entries(SECURITY_HEADERS).forEach(([key, value]) => {
      res.setHeader(key, value as string);
    });

    next();
  });
}

/* ===================== SWAGGER ===================== */

function setupSwaggerDocumentation(app: any) {
  const config = createSwaggerConfig();
  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup(
    `${SWAGGER_CONFIG.GLOBAL_PREFIX}/${SWAGGER_CONFIG.DOCS_PATH}`,
    app,
    document,
    {
      swaggerOptions: {
        ...SWAGGER_UI_OPTIONS,
        requestInterceptor: (req: any) => {
          if (req.headers['X-CSRF-TOKEN']) {
            req.headers['x-csrf-token'] = req.headers['X-CSRF-TOKEN'];
          }
          return req;
        },
      },
      customSiteTitle: 'SIOS Core API Documentation',
    },
  );
}

/* ===================== CORS (FIXED) ===================== */

function setupCors(app: any) {
  if (process.env.NODE_ENV !== 'production') {
    app.use(debugMiddleware);
  }

  app.enableCors({
    origin: [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://192.168.3.11:3000',
    ],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-API-KEY',
      'x-api-key',
      'X-CSRF-TOKEN',
      'x-csrf-token',
      'X-Requested-With',
      'Accept',
      'Origin',
    ],
    credentials: true,
  });
}

/* ===================== BOOTSTRAP ===================== */

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  setupCors(app); // ✅ 1. CORS FIRST
  setupSecurityMiddleware(app); // ✅ 2. Security headers
  setupGlobalConfigurations(app);
  setupSwaggerDocumentation(app);

  const port = process.env.PORT || DEFAULT_PORT;
  await app.listen(port);

  logger.log(`🚀 Server running on http://localhost:${port}`);
}

bootstrap().catch((error) => {
  logger.error('❌ Failed to start application', error);
  process.exit(1);
});
