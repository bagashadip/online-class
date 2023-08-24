import { ApiProperty } from "@nestjs/swagger";
import { IsISO8601, IsNotEmpty, IsOptional } from "class-validator";

export class CreateTeacherCertificateDto {
    @ApiProperty()
    teacherId: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Subject is required' })
    subject: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Name is required' })
    name: string;

    @ApiProperty()
    @IsOptional()
    description: string | null;

    @ApiProperty()
    @IsNotEmpty({ message: 'Publisher is required' })
    publisher: string;

    @ApiProperty()
    @IsOptional()
    @IsISO8601({ strict: true })
    expiredDate: Date | null;

    @ApiProperty()
    @IsOptional()
    certificateFile: string | null;
}
