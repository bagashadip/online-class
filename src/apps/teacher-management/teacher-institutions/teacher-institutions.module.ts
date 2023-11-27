import { Module } from '@nestjs/common';
import { TeacherInstitutionsService } from './teacher-institutions.service';
import { TeacherInstitutionsController } from './teacher-institutions.controller';

@Module({
  controllers: [TeacherInstitutionsController],
  providers: [TeacherInstitutionsService],
})
export class TeacherInstitutionsModule {}
