import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config'; // ✅ CORRECT IMPORT

export interface SecurityConfig {
  apiKeys: {
    webApp: string;
    mobileApp: string;
    internalService: string;
    master: string;
  };
  rateLimiting: {
    enabled: boolean;
    maxRequests: number;
    windowMs: number;
  };
  ipWhitelist: {
    enabled: boolean;
    allowedIps: string[];
  };
  validation: {
    minKeyLength: number;
  };
}

@Injectable()
export class SecurityConfigService {
  constructor(private configService: ConfigService) {}

  get securityConfig(): SecurityConfig {
    return {
      apiKeys: {
        webApp: this.configService.get<string>('API_KEY_WEB_APP')!,
        mobileApp: this.configService.get<string>('API_KEY_MOBILE_APP')!,
        internalService: this.configService.get<string>(
          'API_KEY_INTERNAL_SERVICE',
        )!,
        master: this.configService.get<string>('API_KEY_MASTER')!,
      },
      rateLimiting: {
        enabled:
          this.configService.get<boolean>('ENABLE_RATE_LIMITING') ?? true,
        maxRequests: this.configService.get<number>('RATE_LIMIT_MAX') ?? 100,
        windowMs:
          this.configService.get<number>('RATE_LIMIT_WINDOW_MS') ?? 900000,
      },
      ipWhitelist: {
        enabled: this.configService.get<boolean>('ENABLE_IP_WHITELIST') ?? true,
        allowedIps:
          this.configService.get<string>('ALLOWED_IPS')?.split(',') || [],
      },
      validation: {
        minKeyLength:
          this.configService.get<number>('MIN_API_KEY_LENGTH') ?? 16,
      },
    };
  }

  getAllApiKeys(): string[] {
    const config = this.securityConfig.apiKeys;
    return [
      config.webApp,
      config.mobileApp,
      config.internalService,
      config.master,
    ].filter((key) => key && key.length > 0);
  }

  getKeyClient(key: string): string {
    const config = this.securityConfig.apiKeys;

    if (key === config.webApp) return 'web-app';
    if (key === config.mobileApp) return 'mobile-app';
    if (key === config.internalService) return 'internal-service';
    if (key === config.master) return 'master';

    return 'unknown';
  }
}
