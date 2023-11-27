import { Module } from '@nestjs/common';
import { TeacherCertificatesService } from './teacher-certificates.service';
import { TeacherCertificatesController } from './teacher-certificates.controller';

@Module({
  controllers: [TeacherCertificatesController],
  providers: [TeacherCertificatesService],
})
export class TeacherCertificatesModule {}
