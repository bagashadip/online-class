import { PartialType } from '@nestjs/swagger';
import { CreateTeacherCertificateDto } from './create-teacher-certificate.dto';

export class UpdateTeacherCertificateDto extends PartialType(
  CreateTeacherCertificateDto,
) {}
