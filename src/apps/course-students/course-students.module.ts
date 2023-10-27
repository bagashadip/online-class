import { Module } from '@nestjs/common';
import { CourseStudentsService } from './course-students.service';
import { CourseStudentsController } from './course-students.controller';
import { SmtpEmailService } from '@/utils/smtp/smtp-email.service';

@Module({
  controllers: [CourseStudentsController],
  providers: [CourseStudentsService, SmtpEmailService],
})
export class CourseStudentsModule {}
