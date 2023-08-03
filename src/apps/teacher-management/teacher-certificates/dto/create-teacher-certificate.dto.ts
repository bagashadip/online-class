import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsISO8601, IsNotEmpty } from "class-validator";

export class CreateTeacherCertificateDto {
    @ApiProperty()
    @IsNotEmpty({ message: 'Teacher ID is required' })
    teacherId: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Subject is required' })
    subject: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Name is required' })
    name: string;

    @ApiProperty()
    description: string | null;

    @ApiProperty()
    @IsNotEmpty({ message: 'Publisher is required' })
    publisher: string;

    @ApiProperty()
    @IsISO8601({ strict: true })
    expiredDate: Date | null;

    @ApiProperty()
    certificateFile: string | null;
}
