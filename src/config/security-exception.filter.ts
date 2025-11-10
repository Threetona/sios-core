import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  BadRequestException,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(BadRequestException)
export class SecurityExceptionFilter implements ExceptionFilter {
  catch(exception: BadRequestException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    // Log security-related validation failures
    if (
      request.url.includes('/search') &&
      exception.getResponse()['message']?.includes('Invalid')
    ) {
      console.warn('Security validation failed:', {
        url: request.url,
        query: request.query,
        ip: request.ip,
        userAgent: request.get('User-Agent'),
        error: exception.getResponse(),
      });
    }

    response.status(status).json(exception.getResponse());
  }
}
