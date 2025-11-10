import { Controller, Get, Res, Req, Logger, UseFilters } from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SecurityExceptionFilter } from '../config/security-exception.filter';
import { ApiKey } from '../auth/api-key.decorator';

@ApiTags('Security')
@Controller('api')
@UseFilters(SecurityExceptionFilter)
@ApiKey()
export class CsrfController {
  @Get('csrf-token')
  @ApiOperation({ summary: 'Get CSRF token' })
  @ApiResponse({
    status: 200,
    description: 'CSRF token retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        csrfToken: { type: 'string' },
        timestamp: { type: 'string', format: 'date-time' },
      },
    },
  })
  getCsrfToken(@Req() req: Request, @Res() res: Response) {
    try {
      // Type assertion untuk bypass TypeScript error
      const customReq = req as any;

      if (typeof customReq.csrfToken !== 'function') {
        logger.warn('CSRF token function not available on request');
        return res.status(500).json({
          message: 'CSRF token function not available',
          timestamp: new Date().toISOString(),
        });
      }

      const csrfToken = customReq.csrfToken();

      if (!csrfToken) {
        logger.warn('CSRF token is empty');
        return res.status(500).json({
          message: 'CSRF token generation failed',
          timestamp: new Date().toISOString(),
        });
      }

      logger.log(`CSRF token generated successfully for session`);

      res.json({
        csrfToken: csrfToken,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('Error generating CSRF token:', error);
      res.status(500).json({
        message: 'Failed to generate CSRF token',
        error:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
        timestamp: new Date().toISOString(),
      });
    }
  }

  @Get('health')
  @ApiOperation({ summary: 'Health check' })
  @ApiResponse({
    status: 200,
    description: 'Service health status',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string' },
        timestamp: { type: 'string', format: 'date-time' },
        service: { type: 'string' },
      },
    },
  })
  healthCheck() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'SIOS Core API',
    };
  }
}

// Tambahkan logger
const logger = new Logger('CsrfController');
