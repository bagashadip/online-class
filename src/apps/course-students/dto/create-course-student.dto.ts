import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional } from "class-validator";

export class CreateCourseStudentDto {
    @ApiProperty()
    id: string;

    @ApiProperty()
    @IsNotEmpty()
    courseId: string;

    @ApiProperty()
    @IsNotEmpty()
    studentId: string;

    @ApiProperty()
    @IsNotEmpty()
    status: string;

    @ApiProperty()
    @IsOptional()
    additionalDocument: string | null;
}
