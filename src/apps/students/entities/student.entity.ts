import { ApiProperty } from "@nestjs/swagger";
import { Student } from "@prisma/client";

export class StudentEntity implements Student {
    @ApiProperty()
    id: string;
    
    @ApiProperty()
    userId: string;

    @ApiProperty()
    identityNumber: string;

    @ApiProperty()
    birthDate: string;
    
    @ApiProperty()
    createdAt: Date;

    @ApiProperty()
    updatedAt: Date;
}
