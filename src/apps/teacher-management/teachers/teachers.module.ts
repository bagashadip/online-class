import { Module } from '@nestjs/common';
import { TeachersService } from './teachers.service';
import { TeachersController } from './teachers.controller';
import { FileUploadService } from '@/utils/s3/s3.service';
import { SmtpEmailService } from '@/utils/smtp/smtp-email.service';

@Module({
  controllers: [TeachersController],
  providers: [TeachersService, FileUploadService, SmtpEmailService],
})
export class TeachersModule {}
