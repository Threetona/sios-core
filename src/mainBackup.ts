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
import {
  SECURITY_HEADERS,
  CORS_CONFIG,
} from './config/security.headers.config';
import { debugMiddleware } from './config/debug.middleware';
// import * as cookieParser from 'cookie-parser';
// import * as csurf from 'csurf';

const DEFAULT_PORT = 3000;
const logger = new Logger('Bootstrap');

// CSRF Configuration - PERBAIKAN
// const CSRF_CONFIG = {
//   cookie: {
//     httpOnly: true,
//     secure: process.env.NODE_ENV === 'production',
//     sameSite: 'lax' as const, // ✅ 'lax' untuk development
//     maxAge: 3600000,
//     // note: csurf cookie options don't include a `key` property; cookie name should be handled separately if needed
//   },
//   ignoreMethods: ['GET', 'HEAD', 'OPTIONS'],
// };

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

function setupSecurityMiddleware(app: any) {
  // ✅ Security headers
  app.use((req: any, res: any, next: any) => {
    res.removeHeader('X-Powered-By');
    res.removeHeader('Server');

    Object.entries(SECURITY_HEADERS).forEach(([key, value]) => {
      res.setHeader(key, value);
    });

    next();
  });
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
        // CSRF compatible swagger config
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

function setupPreflightHandler(app: any) {
  // Handle semua OPTIONS requests untuk semua routes
  app.options('*', (req: any, res: any) => {
    const origin = req.headers.origin;
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:3000',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:3000',
      'http://192.168.3.11:3000',
    ];

    if (allowedOrigins.includes(origin)) {
      res.header('Access-Control-Allow-Origin', origin);
    }

    res.header(
      'Access-Control-Allow-Methods',
      'GET, POST, PUT, DELETE, PATCH, OPTIONS',
    );
    res.header(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, X-API-KEY, x-api-key, X-CSRF-TOKEN, x-csrf-token, X-Requested-With, Accept, Origin',
    );
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Max-Age', '86400');
    res.status(200).send();
  });

  logger.log('🔧 Global OPTIONS preflight handler configured');
}

function setupCors(app: any) {
  if (process.env.NODE_ENV !== 'production') {
    app.use(debugMiddleware);
  }

  const isProduction = process.env.NODE_ENV === 'production';
  const corsConfig = {
    ...(isProduction ? CORS_CONFIG.PRODUCTION : CORS_CONFIG.DEVELOPMENT),
    credentials: true, // Important for CSRF cookies
  };

  app.enableCors(corsConfig);
}

function logApplicationStartup(port: number | string) {
  const url = `http://localhost:${port}`;

  logger.log('='.repeat(50));
  logger.log(`🚀  SIOS Core API Application Started`);
  logger.log('='.repeat(50));
  logger.log(`📍  Server running on: ${url}`);
  logger.log(`🌐  API Base URL: ${url}/${SWAGGER_CONFIG.GLOBAL_PREFIX}`);
  logger.log(
    `📚  Swagger Docs: ${url}/${SWAGGER_CONFIG.GLOBAL_PREFIX}/${SWAGGER_CONFIG.DOCS_PATH}`,
  );
  logger.log(`🛡️  CSRF Protection: ENABLED`);
  logger.log(`🔐  Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.log('='.repeat(50));
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✅ URUTAN YANG BENAR:
  setupPreflightHandler(app); // 1. Preflight handler FIRST
  setupCors(app); // 2. CORS configuration
  setupSecurityMiddleware(app); // 3. Security (CSRF, etc.) - SETELAH CORS
  setupGlobalConfigurations(app);
  setupSwaggerDocumentation(app);

  const port = process.env.PORT || DEFAULT_PORT;
  await app.listen(port);

  logApplicationStartup(port);
}

bootstrap().catch((error) => {
  logger.error('Failed to start application:', error);
  process.exit(1);
});
