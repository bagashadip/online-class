import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty } from "class-validator";

export class CreateTeacherInstitutionDto {
    @ApiProperty()
    teacherId: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Role is required' })
    role: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Institution name is required' })
    institutionName: string;

    @ApiProperty()
    companyAddress: string | null;

    @ApiProperty()
    companyPhone: string | null;

    @ApiProperty()
    @IsEmail({}, { message: 'Email is not valid' })
    companyEmail: string | null;
}
