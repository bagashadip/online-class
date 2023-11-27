import { PartialType } from '@nestjs/swagger';
import { CreateTeacherOrganizationDto } from './create-teacher-organization.dto';

export class UpdateTeacherOrganizationDto extends PartialType(
  CreateTeacherOrganizationDto,
) {}
