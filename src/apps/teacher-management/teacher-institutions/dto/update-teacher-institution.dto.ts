import { PartialType } from '@nestjs/swagger';
import { CreateTeacherInstitutionDto } from './create-teacher-institution.dto';

export class UpdateTeacherInstitutionDto extends PartialType(
  CreateTeacherInstitutionDto,
) {}
