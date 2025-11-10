import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { FormRequestModule } from './form-request/form-request.module';
import { ThrottlerModule } from '@nestjs/throttler/dist/throttler.module';
import { PatternModule } from './pattern/pattern.module';
import { AuthModule } from './auth/auth.module';
import { RoleModule } from './role/role.module';
import { ThrottlerGuard } from '@nestjs/throttler/dist/throttler.guard';
import { APP_GUARD } from '@nestjs/core';
import { CsrfModule } from './csrf/csrf.module';
@Module({
  imports: [
    // Configuration Module - Global
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 100, // 100 requests per minute
      },
    ]),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Database Module
    PrismaModule,

    // Business Modules
    FormRequestModule,
    PatternModule,

    // Security Module - Global
    AuthModule,

    RoleModule,

    CsrfModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModuleBackup {}
