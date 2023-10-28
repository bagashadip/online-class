import { Module } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { SmtpEmailService } from '@/utils/smtp/smtp-email.service';

@Module({
  controllers: [CoursesController],
  providers: [CoursesService, SmtpEmailService],
})
export class TeacherCoursesModule {}
