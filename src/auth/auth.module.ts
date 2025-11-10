import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ApiKeyGuard } from './api-key.guard';
import { SecurityConfigService } from '../config/security.config';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [ApiKeyGuard, SecurityConfigService],
  exports: [ApiKeyGuard, SecurityConfigService],
})
export class AuthModule {}
