import {
  Controller,
  Get,
  Req,
  Logger,
  UseFilters,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Request } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { SecurityExceptionFilter } from '../config/security-exception.filter';
import { SkipThrottle } from '@nestjs/throttler';
import { ApiKey } from '../auth/api-key.decorator';

@ApiTags('Security')
@Controller('api')
@UseFilters(SecurityExceptionFilter)
export class CsrfController {
  private readonly logger = new Logger('CsrfController');

  @Get('csrf-token')
  @SkipThrottle()
  getCsrfToken(@Req() req: Request) {
    const customReq = req as any;

    if (typeof customReq.csrfToken !== 'function') {
      throw new ServiceUnavailableException('CSRF service unavailable');
    }

    const token = customReq.csrfToken();

    if (!token) {
      throw new ServiceUnavailableException('Failed to generate CSRF token');
    }

    return {
      csrfToken: token,
      timestamp: new Date().toISOString(),
    };
  }

  //   @SkipThrottle()
  //   @Get('csrf-token')
  //   @ApiOperation({ summary: 'Get CSRF token' })
  //   @ApiResponse({ status: 200 })
  //   getCsrfToken(@Req() req: Request, @Res() res: Response) {
  //     const customReq = req as any;

  //     if (typeof customReq.csrfToken !== 'function') {
  //       this.logger.error('csrfToken() not available');
  //       return res.status(503).json({
  //         message: 'CSRF service unavailable',
  //         timestamp: new Date().toISOString(),
  //       });
  //     }

  //     const token = customReq.csrfToken();

  //     if (!token) {
  //       this.logger.error('Empty CSRF token');
  //       return res.status(503).json({
  //         message: 'Failed to generate CSRF token',
  //         timestamp: new Date().toISOString(),
  //       });
  //     }

  //     if (process.env.NODE_ENV !== 'production') {
  //       this.logger.debug('CSRF token generated');
  //     }

  //     return res.json({
  //       csrfToken: token,
  //       timestamp: new Date().toISOString(),
  //     });
  //   }

  @ApiKey()
  @Get('health')
  healthCheck() {
    return {
      status: 'ok',
      service: 'SIOS Core API',
      timestamp: new Date().toISOString(),
    };
  }
}
