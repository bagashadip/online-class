import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class AuthRequestResetPasswordDto {
  @ApiProperty()
  @IsNotEmpty({ message: 'Email or email is required' })
  email: string;
}
