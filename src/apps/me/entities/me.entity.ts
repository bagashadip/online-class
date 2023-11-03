import { User } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class MeEntity {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  password: string;

  @ApiProperty()
  phone: string | null;

  @ApiProperty()
  address: string | null;

  @ApiProperty()
  profilePicture: string | null;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  roleId: string | null;

  @ApiProperty()
  officeId: string | null;

  @ApiProperty()
  birthDate?: string;

  @ApiProperty()
  identityNumber?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
