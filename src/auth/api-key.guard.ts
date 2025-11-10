import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config'; // ✅ CORRECT IMPORT
import { Request } from 'express';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  private readonly logger = new Logger(ApiKeyGuard.name);

  constructor(private configService: ConfigService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const apiKey = request.headers['x-api-key'] as string;

    try {
      // Simple validation langsung
      const validKeys = [
        this.configService.get('API_KEY_WEB_APP'),
        this.configService.get('API_KEY_MOBILE_APP'),
        this.configService.get('API_KEY_INTERNAL_SERVICE'),
        this.configService.get('API_KEY_MASTER'),
      ].filter(Boolean);

      if (!apiKey) {
        throw new UnauthorizedException({
          code: 'API_KEY_MISSING',
          message: 'API Key is required in X-API-KEY header',
        });
      }

      if (!validKeys.includes(apiKey)) {
        throw new UnauthorizedException({
          code: 'API_KEY_INVALID',
          message: 'Invalid API Key',
        });
      }

      this.logger.log(
        `API Key validated successfully for client IP: ${request.ip}`,
      );
      return true;
    } catch (error) {
      this.logger.error(`API Key validation failed: ${error.message}`);
      throw error;
    }
  }
}
