import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsIn, IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateStatusTeacherDto {
  @ApiProperty()
  @IsIn(['pending', 'reject', 'verified_by_admin', 'verified_by_head'], {
    message:
      'Status must be either "pending", "reject", "verified_by_admin", or "verified_by_head"',
  })
  @IsNotEmpty({ message: 'status is required' })
  status: string;
}
