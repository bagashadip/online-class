import { ApiProperty } from '@nestjs/swagger'
import { Place, Prisma } from '@prisma/client'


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
    createdAt: Date;

    @ApiProperty()
    updatedAt: Date;
}
