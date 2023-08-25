import { CreateStudentDto } from "@/apps/students/dto/create-student.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsBoolean, IsEmail, IsNotEmpty, IsObject, IsOptional, IsPhoneNumber, MinLength, ValidateNested } from "class-validator";

export class AuthRegisterStudentDto {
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
  @IsNotEmpty({ message: 'student is required' })
  @ValidateNested()
  @Type(() => CreateStudentDto)
  student: CreateStudentDto
}