import { ApiProperty } from "@nestjs/swagger";
import { TeacherInstitution } from "@prisma/client";

export class TeacherInstitutionEntity implements TeacherInstitution {
    @ApiProperty()
    id: string;

    @ApiProperty()
    teacherId: string;

    @ApiProperty()
    role: string;

    @ApiProperty()
    institutionName: string;

    @ApiProperty()
    companyField: string;

    @ApiProperty()
    companyAddress: string | null;

    @ApiProperty()
    companyPhone: string | null;

    @ApiProperty()
    companyEmail: string | null;

    @ApiProperty()
    createdAt: Date;

    @ApiProperty()
    updatedAt: Date;
}
