import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsOptional } from "class-validator";

export class CreateTeacherInstitutionDto {
    teacherId: string;

    @ApiProperty()
    @IsOptional()
    role: string;

    @ApiProperty()
    @IsOptional()
    institutionName: string;

    @ApiProperty()
    companyAddress: string | null;

    @ApiProperty()
    companyPhone: string | null;

    @ApiProperty()
    @IsOptional()
    companyEmail: string | null;
}
