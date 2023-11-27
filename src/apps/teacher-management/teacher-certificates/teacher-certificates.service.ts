import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateTeacherCertificateDto } from './dto/create-teacher-certificate.dto';
import { UpdateTeacherCertificateDto } from './dto/update-teacher-certificate.dto';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { PrismaService } from '@/utils/prisma/prisma.service';
import { DataTableService } from '@/utils/datatable/datatable.service';

@Injectable()
export class TeacherCertificatesService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService,
  ) {}

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT tc."id", tc."teacherId", tc."subject", tc."name", tc."description", tc."publisher", tc."expiredDate", tc."certificateFile", tc."createdAt"
      FROM teacher_certificates tc
      `,
      {
        orderableColumn: [
          'id',
          'teacherId',
          'subject',
          'name',
          'description',
          'publisher',
          'expiredDate',
          'certificateFile',
        ],
        searchableColumn: [
          'id',
          'teacherId',
          'subject',
          'name',
          'publisher',
          'expiredDate',
        ],
      },
      {
        ...params,
      },
    );

    return this.dataTable.execute();
  }

  async findOne(id: string) {
    const certificate = await this.prisma.teacherCertificate.findUnique({
      where: { id },
    });

    if (!certificate) {
      throw new BadRequestException(['Certificate not found']);
    }

    return certificate;
  }

  async create(createTeacherCertificateDto: CreateTeacherCertificateDto) {
    const certificate = await this.prisma.teacherCertificate.create({
      data: {
        ...createTeacherCertificateDto,
      },
    });

    return certificate;
  }

  async update(
    id: string,
    updateTeacherCertificateDto: UpdateTeacherCertificateDto,
  ) {
    const certificate = await this.prisma.teacherCertificate.findUnique({
      where: { id },
    });
    if (!certificate) {
      throw new BadRequestException('Certificate not found');
    }

    return this.prisma.teacherCertificate.update({
      where: {
        id,
      },
      data: {
        ...updateTeacherCertificateDto,
      },
    });
  }

  async remove(id: string) {
    const certificate = await this.prisma.teacherCertificate.findUnique({
      where: { id },
    });
    if (!certificate) {
      throw new BadRequestException('Certificate not found');
    }

    return this.prisma.teacherCertificate.delete({
      where: {
        id,
      },
    });
  }
}
