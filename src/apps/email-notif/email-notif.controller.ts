import { Controller, Post, Body, Request } from '@nestjs/common';
import { EmailNotifService } from './email-notif.service';
import { ApiTags } from '@nestjs/swagger';
import { ResendActivationDto } from './dto/resend-activation.dto';

@Controller('email-notif')
@ApiTags('Email Notif')
export class EmailNotifController {
  constructor(private readonly emailNotifService: EmailNotifService) {}

  @Post('resend-activation')
  resendActivation(
    @Body() resendActivationDto: ResendActivationDto,
    @Request() req,
  ) {
    const host = req.get('host');
    const protocol = req.protocol;
    const urlHost = `${protocol}://${host}`;
    return this.emailNotifService.resendActivation(
      resendActivationDto,
      urlHost,
    );
  }
}
