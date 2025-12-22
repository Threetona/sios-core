import { Injectable } from '@nestjs/common';
import * as csurf from 'csurf';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class CsrfService {
  private csrfProtection: any;

  constructor() {
    this.csrfProtection = csurf({
      cookie: {
        httpOnly: true,
        // secure: process.env.NODE_ENV === 'production',
        secure: false,
        sameSite: 'lax', // ✅ Ubah ke 'lax' untuk development
      },
    });
  }

  use(req: Request, res: Response, next: NextFunction) {
    console.log('🔐 CSRF Middleware applied to:', req.method, req.url);

    return this.csrfProtection(req, res, (err: any) => {
      if (err) {
        console.error('🔐 CSRF Middleware error:', err);
        // Untuk error CSRF, tetap lanjutkan untuk GET requests
        if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
          return next();
        }
        return next(err);
      }
      next();
    });
  }

  getMiddleware() {
    return this.csrfProtection;
  }

  getToken(req: any): string {
    return req.csrfToken ? req.csrfToken() : '';
  }
}
