import { ApiProperty } from "@nestjs/swagger";
import { Documentation } from "@prisma/client";

export class DocumentationEntity implements Documentation {
    @ApiProperty()
    id: string;

    @ApiProperty()
    courseId: string;

    @ApiProperty()
    mediaFile: string[];

    @ApiProperty()
    material: string;

    @ApiProperty()
    status: string;

    createdAt: Date;

    updatedAt: Date;

}
