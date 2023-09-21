import { CourseCategory } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class CourseCategoryEntity implements CourseCategory {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  image: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
