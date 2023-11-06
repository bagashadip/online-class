import { Course } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class CourseEntity implements Course {
  @ApiProperty()
  id: string;

  @ApiProperty()
  courseCategoryId: string;

  @ApiProperty()
  teacherId: string;

  @ApiProperty()
  placeId: string;

  @ApiProperty()
  courseStatusId: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  type: string;

  @ApiProperty()
  studentRequirement: string;

  @ApiProperty()
  schedule: string[];

  @ApiProperty()
  stateMentLetterFile: string;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  rating: number;

  @ApiProperty()
  capacity: number;

  @ApiProperty()
  syllabus_file: string;

  @ApiProperty()
  assignmentLetter: string;

  createdAt: Date;

  updatedAt: Date;
}
