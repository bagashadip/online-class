import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional } from "class-validator";

export class CreateStudentDto {
    @ApiProperty()
    @IsOptional()
    userId: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Identity number is required' })
    identityNumber: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Birth date is required' })
    birthDate: string;
}
