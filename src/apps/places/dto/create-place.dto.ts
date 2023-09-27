import { ApiProperty } from "@nestjs/swagger";
import { Prisma } from "@prisma/client";
import { IsArray, IsBoolean, IsNotEmpty, IsOptional } from "class-validator";

export class CreatePlaceDto {
    @ApiProperty()
    @IsNotEmpty({ message: 'Place name is required' })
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
    @IsBoolean()
    @IsOptional()
    isActive: boolean;

    @ApiProperty()
    picture: string | null;

    @ApiProperty()
    @IsArray()
    availableTime: Date[];
}
