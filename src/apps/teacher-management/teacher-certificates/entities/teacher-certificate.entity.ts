import { ApiProperty } from "@nestjs/swagger";
import { TeacherCertificate } from "@prisma/client";

export class TeacherCertificateEntity implements TeacherCertificate {
    @ApiProperty()
    id: string;

    @ApiProperty()
    teacherId: string;

    @ApiProperty()
    subject: string;

    @ApiProperty()
    name: string;

    @ApiProperty()
    description: string | null;

    @ApiProperty()
    publisher: string;

    @ApiProperty()
    expiredDate: Date;

    @ApiProperty()
    certificateFile: string;

    @ApiProperty()
    createdAt: Date;

    @ApiProperty()
    updatedAt: Date;
}
