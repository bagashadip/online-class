import { CreateTeacherCertificateDto } from '@/apps/teacher-management/teacher-certificates/dto/create-teacher-certificate.dto';
import { CreateTeacherInstitutionDto } from '@/apps/teacher-management/teacher-institutions/dto/create-teacher-institution.dto';
import { CreateTeacherOrganizationDto } from '@/apps/teacher-management/teacher-organizations/dto/create-teacher-organization.dto';
import { CreateTeacherDto } from '@/apps/teacher-management/teachers/dto/create-teacher.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsDate, IsEmail, IsIn, IsNotEmpty, IsObject, IsOptional, IsPhoneNumber, MinLength, ValidateNested } from 'class-validator';

export class AuthRegisterTeacherDto {
  @ApiProperty()
  @IsNotEmpty({ message: 'register_type is required' })
  @IsIn(['individu', 'organisasi'], { message: 'register_type must be either "individu" or "organisasi"' })
  register_type: string;

  @ApiProperty()
  @IsNotEmpty({ message: 'Username is required' })
  username: string;

  @ApiProperty()
  @IsNotEmpty({ message: 'Email is required' })
  @IsEmail({}, { message: 'Email is not valid' })
  email: string;

  @ApiProperty()
  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  password: string;

  @ApiProperty()
  @IsNotEmpty({ message: 'Name is required' })
  name: string;

  @ApiProperty()
  @IsOptional()
  @IsPhoneNumber('ID', { message: 'Phone is not valid' })
  phone: string;

  @ApiProperty()
  @IsOptional()
  address: string | null;

  @ApiProperty()
  @IsBoolean({ message: 'IsActive must be a boolean' })
  @IsOptional()
  isActive: boolean;

  @ApiProperty()
  @IsNotEmpty({ message: 'Role is required' })
  roleId: string | null;

  @ApiProperty()
  officeId: string | null;

  @ApiProperty()
  @IsObject()
  @IsNotEmpty({ message: 'teacher is required' })
  @ValidateNested()
  @Type(() => CreateTeacherDto)
  teacher: CreateTeacherDto;

  @ApiProperty()
  @IsObject()
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateTeacherOrganizationDto)
  organization: CreateTeacherOrganizationDto

  @ApiProperty()
  @IsObject()
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateTeacherInstitutionDto)
  institution: CreateTeacherInstitutionDto

  @ApiProperty()
  @IsObject()
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateTeacherCertificateDto)
  certificate: CreateTeacherCertificateDto
}