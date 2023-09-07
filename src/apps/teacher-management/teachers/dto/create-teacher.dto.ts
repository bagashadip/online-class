import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsIn, IsNotEmpty, IsOptional } from "class-validator";

export class CreateTeacherDto {
    userId: string;

    @ApiProperty()
    @IsIn(['M', 'F'], { message: 'Gender must be either "M" or "F"' })
    @IsOptional()
    gender: string | null;

    @ApiProperty()
    @IsOptional()
    phone: string | null;

    @ApiProperty()
    @IsOptional()
    birthPlace: string | null;

    @ApiProperty()
    @IsDateString()
    birthDate: string | null;

    @ApiProperty()
    @IsOptional()
    address: string | null;

    @ApiProperty()
    @IsNotEmpty({ message: 'Identity number is required' })
    identityNumber: string;

    @ApiProperty()
    @IsOptional()
    identityPicture: string | null;

    @ApiProperty()
    @IsOptional()
    selfiePicture: string | null;

    @ApiProperty()
    @IsOptional()
    lastEducation: string | null;

    @ApiProperty()
    @IsOptional()
    university: string | null;

    @ApiProperty()
    @IsOptional()
    faculty: string | null;

    @ApiProperty()
    @IsOptional()
    experienceType: string | null;

    @ApiProperty()
    @IsOptional()
    currentJob: string | null;

    @ApiProperty()
    @IsOptional()
    cvDocument: string | null;

    @ApiProperty()
    @IsOptional()
    status: string | null;

    @ApiProperty()
    @IsOptional()
    @IsIn(['individu', 'organisasi'], { message: 'register_type must be either "individu" or "organisasi"' })
    registerType: string | null;
}
