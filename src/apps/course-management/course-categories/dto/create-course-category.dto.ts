import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional } from 'class-validator';
import { Prisma } from '@prisma/client';

export class CreateCourseCategoryDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  @IsNotEmpty({ message: 'Category name is required' })
  name: string;

  @ApiProperty()
  @IsOptional()
  description: string;

  @ApiProperty()
  @IsBoolean()
  @IsNotEmpty({ message: 'Category isActive is required' })
  isActive: boolean;

  @ApiProperty()
  @IsOptional()
  image: string;
}
