import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class RecaptchaV3Service {
  private readonly recaptchaSecretKey = process.env.RECAPTCHA_V3_SECRET;

  async verifyToken(token: string): Promise<boolean> {
    try {
      const response = await axios.post(
        'https://www.google.com/recaptcha/api/siteverify',
        `secret=${this.recaptchaSecretKey}&response=${token}`,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );
      
      if (response.data.success) {
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('reCAPTCHA verification error:', error);
      return false;
    }
  }
}
