import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class ResendActivationDto {
  @ApiProperty()
  @IsNotEmpty({ message: 'Email or email is required' })
  email: string;
}
