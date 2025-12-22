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
import * as cookieParser from 'cookie-parser';

const DEFAULT_PORT = 3000;
const logger = new Logger('Bootstrap');

async function setupGlobalConfigurations(app: any) {
  app.useGlobalFilters(new AllExceptionsFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors: any[]) => {
        const messages = errors.map((error) => ({
          property: error.property,
          constraints: error.constraints,
        }));
        return new BadRequestException({
          message: 'Validation failed',
          errors: messages,
        });
      },
    }),
  );

  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  app.setGlobalPrefix(SWAGGER_CONFIG.GLOBAL_PREFIX);
}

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

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  /**
   * ============================================================
   * 1️⃣ COOKIE PARSER (WAJIB UNTUK CSRF)
   * ============================================================
   */
  app.use(cookieParser());

  /**
   * ============================================================
   * 2️⃣ CORS (SATU KALI SAJA – JANGAN DUPLIKAT)
   * ============================================================
   */
  app.enableCors({
    origin: [
      'http://localhost:5173',
      'http://localhost:3000',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:3000',
      'http://192.168.3.11',
      'http://192.168.3.11:5173',
      'http://192.168.3.11:3000',
    ],
    credentials: true,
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
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    maxAge: 86400,
  });

  /**
   * ============================================================
   * 3️⃣ GLOBAL CONFIG
   * ============================================================
   */
  await setupGlobalConfigurations(app);

  /**
   * ============================================================
   * 4️⃣ SWAGGER
   * ============================================================
   */
  setupSwaggerDocumentation(app);

  const port = process.env.PORT || DEFAULT_PORT;
  await app.listen(port);

  logger.log('='.repeat(50));
  logger.log(`🚀  SIOS Core API Started`);
  logger.log(`🌐  Local     : http://localhost:${port}`);
  logger.log(`🌐  Network   : http://192.168.3.11:${port}`);
  logger.log(
    `📚  Swagger   : /${SWAGGER_CONFIG.GLOBAL_PREFIX}/${SWAGGER_CONFIG.DOCS_PATH}`,
  );
  logger.log(`🔐  Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.log(`🍪  Cookie Parser: ENABLED`);
  logger.log(`🌍  CORS: ENABLED`);
  logger.log('='.repeat(50));
}

bootstrap().catch((error) => {
  logger.error('❌ Failed to start application', error);
  process.exit(1);
});
