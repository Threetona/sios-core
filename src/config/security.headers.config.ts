export const SECURITY_HEADERS = {
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline'",
  // Jangan set cookie header di sini, sudah dihandle oleh cookie-parser & csurf
};

export const CORS_CONFIG = {
  DEVELOPMENT: {
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://192.168.3.11:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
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
      'Access-Control-Request-Method',
      'Access-Control-Request-Headers',
    ],
    exposedHeaders: ['X-CSRF-TOKEN', 'X-API-KEY-EXPIRY'],
    credentials: true, // Important for CSRF
    maxAge: 86400, // 24 hours
    preflightContinue: false,
    optionsSuccessStatus: 204,
  },
  PRODUCTION: {
    origin: process.env.ALLOWED_ORIGINS?.split(',') || [
      'https://aplikasi.co.id/SIOS/',
      'https://192.168.3.11/SIOS/',
      'https://192.168.3.11:5173/SIOS/',
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-CSRF-TOKEN',
      'X-XSRF-TOKEN',
      'X-API-KEY-INFO',
    ],
    exposedHeaders: ['X-CSRF-TOKEN'],
    credentials: true,
    maxAge: 86400,
  },
};
