import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsNotEmpty, IsOptional } from "class-validator";

export class CreateTeacherDto {
    @ApiProperty()
    @IsNotEmpty({ message: 'User ID is required' })
    userId: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Gender is required' })
    gender: string;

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
    @IsNotEmpty({ message: 'Education is required' })
    lastEducation: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'University is required' })
    university: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Faculty is required' })
    faculty: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Experience is required' })
    experienceType: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Current job is required' })
    currentJob: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'CV Document is required' })
    cvDocument: string;
}
