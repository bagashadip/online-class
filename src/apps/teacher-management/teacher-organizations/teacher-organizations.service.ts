import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateTeacherOrganizationDto } from './dto/create-teacher-organization.dto';
import { UpdateTeacherOrganizationDto } from './dto/update-teacher-organization.dto';
import { PrismaService } from '@/utils/prisma/prisma.service';
import { DataTableService } from '@/utils/datatable/datatable.service';
import { DataTableDto } from '@/utils/datatable/datatable.dto';

@Injectable()
export class TeacherOrganizationsService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService,
  ) {}

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT tr."id", tr."teacherId", tr."nib", tr."directorName", tr."companyName", tr."certificateFile", tr."taxNumber", tr."proofOfTaxPaymentFile", tr."trainingField"
      FROM teacher_organizations tr
      `,
      {
        orderableColumn: [
          'id',
          'teacherId',
          'nib',
          'directorName',
          'companyName',
          'companyAddress',
          'companyPhone',
          'certificateFile',
          'taxNumber',
          'proofOfTaxPaymentFile',
          'companyDeed',
          'trainingField',
        ],
        searchableColumn: [
          'id',
          'teacherId',
          'nib',
          'directorName',
          'companyName',
          'companyPhone',
        ],
      },
      {
        ...params,
      },
    );

    return this.dataTable.execute();
  }

  async findOne(id: string) {
    const organization = await this.prisma.teacherOrganization.findUnique({
      where: { id },
    });

    if (!organization) {
      throw new BadRequestException('Organization not found');
    }

    return organization;
  }

  async create(createTeacherOrganizationDto: CreateTeacherOrganizationDto) {
    const organizationIsExists =
      await this.prisma.teacherOrganization.findFirst({
        where: { teacherId: createTeacherOrganizationDto.teacherId },
      });

    if (organizationIsExists) {
      throw new BadRequestException('Teachers may only have one organization');
    }

    const organization = await this.prisma.teacherOrganization.create({
      data: {
        ...createTeacherOrganizationDto,
      },
    });

    return organization;
  }

  async update(
    id: string,
    updateTeacherOrganizationDto: UpdateTeacherOrganizationDto,
  ) {
    const organization = await this.prisma.teacherOrganization.findUnique({
      where: { id },
    });
    if (!organization) {
      throw new BadRequestException('Organization not found');
    }

    return this.prisma.teacherOrganization.update({
      where: {
        id,
      },
      data: {
        ...updateTeacherOrganizationDto,
      },
    });
  }

  async remove(id: string) {
    const organization = await this.prisma.teacherOrganization.findUnique({
      where: { id },
    });
    if (!organization) {
      throw new BadRequestException('Organization not found');
    }

    return this.prisma.teacherOrganization.delete({
      where: {
        id,
      },
    });
  }
}
