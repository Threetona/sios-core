import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Handle CSRF token errors
    if (exception.code === 'EBADCSRFTOKEN') {
      this.logger.warn(
        `CSRF token validation failed for ${request.method} ${request.url}`,
      );

      const status = HttpStatus.FORBIDDEN;
      response.status(status).json({
        statusCode: status,
        message: 'Invalid CSRF token',
        error: 'Forbidden',
        timestamp: new Date().toISOString(),
        path: request.url,
      });
      return;
    }

    // Handle other exceptions...
    const status = exception.getStatus?.() || HttpStatus.INTERNAL_SERVER_ERROR;
    const message = exception.response?.message || exception.message;

    this.logger.error(`Exception: ${message}`, exception.stack);

    response.status(status).json({
      statusCode: status,
      message: message,
      timestamp: new Date().toISOString(),
      path: request.url,
      ...(process.env.NODE_ENV === 'development' && {
        stack: exception.stack,
      }),
    });
  }
}
