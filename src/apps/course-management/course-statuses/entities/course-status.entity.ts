import { CourseStatus } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class CourseStatusEntity implements CourseStatus {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
