import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty } from "class-validator";

export class CreateTeacherInstitutionDto {
    @ApiProperty()
    @IsNotEmpty({ message: 'Teacher ID is required' })
    teacherId: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Role is required' })
    role: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Company name is required' })
    companyName: string;

    @ApiProperty()
    companyAddress: string | null;

    @ApiProperty()
    companyPhone: string | null;

    @ApiProperty()
    @IsEmail({}, { message: 'Email is not valid' })
    companyEmail: string | null;
}
