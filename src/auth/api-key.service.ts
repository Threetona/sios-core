import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface ApiKeyInfo {
  key: string;
  name: string;
  client: string;
  permissions: string[];
  createdAt: Date;
  isActive: boolean;
}

@Injectable()
export class ApiKeyService {
  constructor(private configService: ConfigService) {}

  getAllApiKeys(): ApiKeyInfo[] {
    return [
      {
        key: this.configService.get<string>('API_KEY_WEB_APP')!,
        name: 'Web Application',
        client: 'frontend-web',
        permissions: [
          'form-request:read',
          'form-request:write',
          'pattern:read',
        ],
        createdAt: new Date('2024-01-01'),
        isActive: true,
      },
      {
        key: this.configService.get<string>('API_KEY_MOBILE_APP')!,
        name: 'Mobile Application',
        client: 'mobile-app',
        permissions: ['form-request:read', 'pattern:read'],
        createdAt: new Date('2024-01-01'),
        isActive: true,
      },
      {
        key: this.configService.get<string>('API_KEY_INTERNAL_SERVICE')!,
        name: 'Internal Service',
        client: 'internal-api',
        permissions: [
          'form-request:read',
          'form-request:write',
          'pattern:read',
          'pattern:write',
        ],
        createdAt: new Date('2024-01-01'),
        isActive: true,
      },
      {
        key: this.configService.get<string>('API_KEY_MASTER')!,
        name: 'Master Key',
        client: 'admin',
        permissions: ['*'],
        createdAt: new Date('2024-01-01'),
        isActive: true,
      },
    ];
  }

  validateApiKeyPermissions(
    apiKey: string,
    requiredPermission: string,
  ): boolean {
    const keyInfo = this.getAllApiKeys().find((k) => k.key === apiKey);

    if (!keyInfo || !keyInfo.isActive) {
      return false;
    }

    // Check if key has required permission
    return (
      keyInfo.permissions.includes('*') ||
      keyInfo.permissions.includes(requiredPermission)
    );
  }

  // Generate new API key (for rotation)
  generateApiKey(client: string): string {
    const chars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    const randomPart = Array.from({ length: 24 }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length)),
    ).join('');

    return `sios_${client}_${new Date().getFullYear()}_${randomPart}`;
  }
}
