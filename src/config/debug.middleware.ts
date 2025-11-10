import { Logger } from '@nestjs/common';

export function debugMiddleware(req: any, res: any, next: any) {
  const logger = new Logger('HTTP');

  logger.debug(`[${req.method}] ${req.originalUrl}`);
  logger.debug('Headers:', JSON.stringify(req.headers, null, 2));
  logger.debug('Query:', JSON.stringify(req.query, null, 2));
  logger.debug('Body:', JSON.stringify(req.body, null, 2));

  // Intercept response untuk logging
  const originalSend = res.send;
  res.send = function (body: any) {
    logger.debug(`Response Status: ${res.statusCode}`);
    logger.debug('Response Body:', body);
    originalSend.call(this, body);
  };

  next();
}
