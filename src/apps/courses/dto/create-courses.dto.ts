import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsBoolean } from 'class-validator';

export class CreateCourseDto {
  @ApiProperty()
  @IsNotEmpty()
  id: string;

  @ApiProperty()
  @IsNotEmpty()
  courseCategoryId: string;

  @ApiProperty()
  @IsNotEmpty()
  teacherId: string;

  @ApiProperty()
  @IsNotEmpty()
  placeId: string;

  @ApiProperty()
  @IsNotEmpty()
  courseStatusId: string;

  @ApiProperty()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  description: string;

  @ApiProperty()
  @IsNotEmpty()
  type: string;

  @ApiProperty()
  studentRequirement: string;

  @ApiProperty()
  schedule: Date;

  @ApiProperty()
  stateMentLetterFile: string;

  @ApiProperty()
  @IsBoolean()
  isActive: boolean;

  @ApiProperty()
  rating: number;
}
