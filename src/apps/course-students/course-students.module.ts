import { Module } from '@nestjs/common';
import { CourseStudentsService } from './course-students.service';
import { CourseStudentsController } from './course-students.controller';

@Module({
  controllers: [CourseStudentsController],
  providers: [CourseStudentsService],
})
export class CourseStudentsModule {}
