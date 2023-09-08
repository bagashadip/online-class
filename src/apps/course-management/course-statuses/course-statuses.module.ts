import { Module } from '@nestjs/common';
import { CourseStatusesService } from './course-statuses.service';
import { CourseStatusesController } from './course-statuses.controller';

@Module({
  controllers: [CourseStatusesController],
  providers: [CourseStatusesService],
})
export class CourseStatusesModule {}
