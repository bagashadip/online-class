import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

export class CreateDocumentationDto {
    @ApiProperty()
    id: string;

    @ApiProperty()
    @IsNotEmpty()
    courseId: string;

    @ApiProperty()
    mediaFile: string[];

    @ApiProperty()
    material: string;

    @ApiProperty()
    @IsNotEmpty()
    status: string;
}
