import { ApiProperty } from "@nestjs/swagger";
import { TeacherOrganization } from "@prisma/client";

export class TeacherOrganizationEntity implements TeacherOrganization {
    @ApiProperty()
    id: string;

    @ApiProperty()
    teacherId: string;

    @ApiProperty()
    nib: string;

    @ApiProperty()
    directorName: string;

    @ApiProperty()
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

    @ApiProperty()
    createdAt: Date;

    @ApiProperty()
    updatedAt: Date;
}
