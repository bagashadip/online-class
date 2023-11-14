// recaptcha.middleware.ts

import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { RecaptchaV3Service } from '@/utils/racaptcha-v3/recaptcha-v3.service';

@Injectable()
export class RecaptchaMiddleware implements NestMiddleware {
  constructor(private readonly recaptchaService: RecaptchaV3Service) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const recaptchaToken = req.body.recaptchaToken;

    if (!recaptchaToken) {
      return res
        .status(400)
        .json({ success: false, message: 'reCAPTCHA token is missing' });
    }

    const isVerified = await this.recaptchaService.verifyToken(recaptchaToken);

    if (isVerified) {
      next();
    } else {
      return res
        .status(403)
        .json({ success: false, message: 'reCAPTCHA verification failed' });
    }
  }
}
