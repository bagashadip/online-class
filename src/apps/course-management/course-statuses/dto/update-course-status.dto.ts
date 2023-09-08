import { PartialType } from '@nestjs/swagger';
import { CreateCourseStatusDto } from './create-course-status.dto';

export class UpdateCourseStatusDto extends PartialType(CreateCourseStatusDto) {}
