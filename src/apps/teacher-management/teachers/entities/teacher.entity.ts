import { ApiProperty } from '@nestjs/swagger';
import { Teacher } from '@prisma/client';

export class TeacherEntity implements Teacher {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  gender: string | null;

  @ApiProperty()
  phone: string | null;

  @ApiProperty()
  birthPlace: string | null;

  @ApiProperty()
  birthDate: string | null;

  @ApiProperty()
  address: string | null;

  @ApiProperty()
  identityNumber: string | null;

  @ApiProperty()
  identityPicture: string | null;

  @ApiProperty()
  selfiePicture: string | null;

  @ApiProperty()
  lastEducation: string;

  @ApiProperty()
  university: string;

  @ApiProperty()
  faculty: string;

  @ApiProperty()
  experienceType: string;

  @ApiProperty()
  currentJob: string;

  @ApiProperty()
  cvDocument: string;

  @ApiProperty()
  status: string;

  @ApiProperty()
  registerType: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
