import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { Prisma } from '@prisma/client';

export class CreateCourseStatusDto {
  @ApiProperty()
  @IsNotEmpty({ message: 'Course status id is required' })
  id: string;

  @ApiProperty()
  @IsNotEmpty({ message: 'Status name is required' })
  name: string;
}
