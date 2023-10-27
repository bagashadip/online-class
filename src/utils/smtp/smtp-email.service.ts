import { BadRequestException, Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import * as Handlebars from 'handlebars';
import * as fs from 'fs/promises';
import { join } from 'path';

@Injectable()
export class SmtpEmailService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT, 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USERNAME,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }

  async sendEmail(to: string, subject: string, params: object, host: string, templateName: string) {
    const templatePath = join(__dirname, '../../../', `../assets/email-template/${templateName}.hbs`);
    const jscLogo = `${host}/api/assets/certificate/jsc-logo.png`;
    params['jsc_logo'] = jscLogo;
    const source = await fs.readFile(templatePath, 'utf8');
    const template = Handlebars.compile(source);
    const compiledHtml = template(params);
    const mailOptions = {
      from: process.env.SMTP_FROM_ADDRESS,
      to,
      subject,
      html: compiledHtml,
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent:', info.response);
      return {
        status: 1,
        message: info.response
      };
    } catch (error) {
      console.error('Error sending email:', error);
      throw new BadRequestException(error);
    }
  }
}
