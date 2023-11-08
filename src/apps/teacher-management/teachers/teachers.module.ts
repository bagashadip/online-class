import { Module } from '@nestjs/common';
import { TeachersService } from './teachers.service';
import { TeachersController } from './teachers.controller';
import { SmtpEmailService } from '@/utils/smtp/smtp-email.service';

@Module({
  controllers: [TeachersController],
  providers: [TeachersService, SmtpEmailService],
})
export class TeachersModule {}
