import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiSecurity } from '@nestjs/swagger';
import { ApiKeyGuard } from './api-key.guard';

export function ApiKey() {
  return applyDecorators(UseGuards(ApiKeyGuard), ApiSecurity('api-key'));
}
