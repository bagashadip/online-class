import { ApiProperty } from '@nestjs/swagger'
import { Place, Prisma } from '@prisma/client'
import { IsArray, IsISO8601, IsString } from 'class-validator';


export class PlaceEntity implements Place {
    @ApiProperty()
    id: string;

    @ApiProperty()
    name: string;

    @ApiProperty()
    capacity: number;

    @ApiProperty()
    address: string | null;

    @ApiProperty()
    type: string;

    @ApiProperty()
    facility: Prisma.JsonValue | null;

    @ApiProperty()
    otherFacility: string | null;

    @ApiProperty()
    isActive: boolean;

    @ApiProperty()
    picture: string | null;

    @ApiProperty()
    @IsArray()
    available_time: Date[];

    @ApiProperty()
    createdAt: Date;

    @ApiProperty()
    updatedAt: Date;
}
