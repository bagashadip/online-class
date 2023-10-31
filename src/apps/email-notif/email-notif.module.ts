import { Module } from '@nestjs/common';
import { EmailNotifService } from './email-notif.service';
import { EmailNotifController } from './email-notif.controller';
import { SmtpEmailService } from '@/utils/smtp/smtp-email.service';

@Module({
  controllers: [EmailNotifController],
  providers: [EmailNotifService, SmtpEmailService],
})
export class EmailNotifModule {}
