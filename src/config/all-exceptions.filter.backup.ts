import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  Logger,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilterBackup implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilterBackup.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Log the error for internal monitoring
    this.logError(exception, request);

    // Handle CSRF errors
    if (
      typeof exception === 'object' &&
      exception !== null &&
      'code' in exception &&
      (exception as any).code === 'EBADCSRFTOKEN'
    ) {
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

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      response.status(status).json({
        statusCode: status,
        message: this.getSafeErrorMessage(exceptionResponse),
        timestamp: new Date().toISOString(),
        path: request.url,
      });
    } else {
      // Generic error response for non-HttpExceptions
      response.status(500).json({
        statusCode: 500,
        message: 'Internal server error',
        timestamp: new Date().toISOString(),
        path: request.url,
      });
    }
  }

  private logError(exception: unknown, request: Request): void {
    const errorMessage =
      exception instanceof Error ? exception.message : 'Unknown error';
    const stack =
      exception instanceof Error ? exception.stack : 'No stack trace';

    this.logger.error(
      `Error occurred: ${errorMessage}`,
      stack,
      `Endpoint: ${request.method} ${request.url}`,
      `IP: ${request.ip}`,
      `User-Agent: ${request.get('user-agent')}`,
    );
  }

  private getSafeErrorMessage(exceptionResponse: string | object): string {
    if (typeof exceptionResponse === 'string') {
      return exceptionResponse;
    }

    if (
      typeof exceptionResponse === 'object' &&
      'message' in exceptionResponse
    ) {
      // Return the message without exposing other details
      return (exceptionResponse as any).message;
    }

    return 'An error occurred';
  }
}
