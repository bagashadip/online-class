import { ApiProperty } from "@nestjs/swagger";
import { CourseStudent } from "@prisma/client";

export class CourseStudentEntity implements CourseStudent {
    @ApiProperty()
    id: string;

    @ApiProperty()
    courseId: string;

    @ApiProperty()
    studentId: string;

    @ApiProperty()
    status: string;

    @ApiProperty()
    additionalDocument: string;

    @ApiProperty()
    rating: number;
    
    createdAt: Date;
    updatedAt: Date;
}
