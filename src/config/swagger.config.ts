import { DocumentBuilder } from '@nestjs/swagger';

export const SWAGGER_CONFIG = {
  GLOBAL_PREFIX: 'sios.core',
  DOCS_PATH: 'docs',
  API_TITLE: 'SIOS Core API',
  API_DESCRIPTION: 'The SIOS Core API documentation for API management',
  API_VERSION: '1.0',
} as const;

export function createSwaggerConfig() {
  return new DocumentBuilder()
    .setTitle(SWAGGER_CONFIG.API_TITLE)
    .setDescription(SWAGGER_CONFIG.API_DESCRIPTION)
    .setVersion(SWAGGER_CONFIG.API_VERSION)
    .addApiKey(
      {
        type: 'apiKey',
        name: 'X-API-KEY',
        in: 'header',
      },
      'api-key',
    )
    .build();
}

export const SWAGGER_UI_OPTIONS = {
  persistAuthorization: true,
  authAction: {
    'api-key': {
      name: 'X-API-KEY',
      schema: {
        type: 'apiKey',
        in: 'header',
        name: 'X-API-KEY',
      },
      value: 'sios-core-secret-key-2024',
    },
  },
};
