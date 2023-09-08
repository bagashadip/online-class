import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsIn, IsNotEmpty, IsOptional } from "class-validator";

export class ChangeStatusCourseDto {
    @ApiProperty()
    @IsNotEmpty({ message: 'status is required' })
    status: string;
}
