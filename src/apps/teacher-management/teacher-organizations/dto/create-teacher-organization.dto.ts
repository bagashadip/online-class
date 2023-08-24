import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

export class CreateTeacherOrganizationDto {
    @ApiProperty()
    teacherId: string | null;

    @ApiProperty()
    @IsNotEmpty({ message: 'NIB is required' })
    nib: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Director name is required' })
    directorName: string;

    @ApiProperty()
    @IsNotEmpty({ message: 'Company name is required' })
    companyName: string;

    @ApiProperty()
    companyAddress: string | null;

    @ApiProperty()
    companyPhone: string | null;

    @ApiProperty()
    certificateFile: string | null;

    @ApiProperty()
    taxNumber: string | null;

    @ApiProperty()
    proofOfTaxPaymentFile: string | null;

    @ApiProperty()
    companyDeed: string | null;

    @ApiProperty()
    trainingField: string | null;
}
