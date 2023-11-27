import { BadRequestException, Injectable } from '@nestjs/common';
import { SmtpEmailService } from '@/utils/smtp/smtp-email.service';
import { ResendActivationDto } from './dto/resend-activation.dto';
import { PrismaService } from '@/utils/prisma/prisma.service';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class EmailNotifService {
  constructor(
    private smtpEmailService: SmtpEmailService,
    private prisma: PrismaService,
  ) {}

  async resendActivation(
    resendActivationDto: ResendActivationDto,
    urlHost: string,
  ) {
    const user = await this.prisma.user.findFirst({
      where: {
        email: resendActivationDto.email,
      },
    });

    if (!user) {
      throw new BadRequestException('User not found.');
    }

    if (user.isActive) {
      throw new BadRequestException('User already activated.');
    }

    const secretKey = process.env.JWT_EMAIL_TOKEN_SECRET;
    const token = jwt.sign({ userId: user.id, email: user.email }, secretKey, {
      expiresIn: '5m',
    });
    const url = `${process.env.PORTAL_URL}/activation-account?token=${token}`;

    const email = user.email;
    const subject = 'Aktivasi Akun Kelas Bersama by Jakarta Smart City';
    const templateName = 'student-register-activation';
    const params = {
      student_name: user.name,
      activation_link: url,
    };
    const sendActivationEmail = await this.smtpEmailService.sendEmail(
      email,
      subject,
      params,
      templateName,
    );

    return {
      status: true,
      message: 'Email has been sent.',
    };
  }
}
