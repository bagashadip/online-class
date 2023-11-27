import { Module } from '@nestjs/common';
import { TeacherOrganizationsService } from './teacher-organizations.service';
import { TeacherOrganizationsController } from './teacher-organizations.controller';

@Module({
  controllers: [TeacherOrganizationsController],
  providers: [TeacherOrganizationsService],
})
export class TeacherOrganizationsModule {}
