import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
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
import { CsrfService } from './csrf/csrf.service';
import { FormSettingModule } from './form-setting/form-setting.module';
import { VjetSetupModule } from './vjet-setup/vjet-setup.module';
import * as cookieParser from 'cookie-parser';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    FormRequestModule,
    PatternModule,
    AuthModule,
    RoleModule,
    CsrfModule,
    FormSettingModule,
    VjetSetupModule, // ✅ Import module
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  // ✅ Implement NestModule
  constructor(private readonly csrfService: CsrfService) {} // ✅ Inject CsrfService

  configure(consumer: MiddlewareConsumer) {
    // ✅ 1. Cookie parser harus pertama
    consumer.apply(cookieParser()).forRoutes('*');

    // ✅ 2. Apply CSRF middleware untuk SEMUA routes
    consumer.apply(this.csrfService.use.bind(this.csrfService)).forRoutes('*');
  }
}
