import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsNotEmpty, IsOptional } from "class-validator";

export class CreateStudentDto {
    @IsOptional()
    userId: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Identity number is required' })
    identityNumber: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Birth date is required' })
    birthDate: string;

    @ApiProperty()
    @IsIn(['M', 'F'], { message: 'Gender must be either "M" or "F"' })
    @IsNotEmpty({ message: 'Gender is required' })
    gender: string;
}
