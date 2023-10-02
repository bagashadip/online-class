import { ApiHideProperty, ApiProperty, PartialType } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { IsBoolean, IsEmail, IsNotEmpty, IsOptional, MinLength } from 'class-validator';

export class UpdateMeDto  {
    @ApiProperty()
    @IsNotEmpty({ message: 'Name is required' })
    name: string;
  
    @ApiProperty()
    @IsOptional()
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    password: string;
  
    @ApiProperty()
    @IsOptional()
    phone: string | null;
  
    @ApiProperty()
    @IsOptional()
    address: string | null;
  
    @ApiProperty()
    @IsBoolean({ message: 'IsActive must be a boolean' })
    @IsOptional()
    isActive: boolean;
  
    @ApiProperty()
    @IsOptional()
    roleId: string | null;
  
    @ApiProperty()
    officeId: string | null;

    @ApiProperty()
    birthDate?: string;

    @ApiProperty()
    identityNumber?: string;
}
