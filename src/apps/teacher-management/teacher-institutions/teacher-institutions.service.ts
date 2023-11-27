import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateTeacherInstitutionDto } from './dto/create-teacher-institution.dto';
import { UpdateTeacherInstitutionDto } from './dto/update-teacher-institution.dto';
import { PrismaService } from '@/utils/prisma/prisma.service';
import { DataTableService } from '@/utils/datatable/datatable.service';
import { DataTableDto } from '@/utils/datatable/datatable.dto';

@Injectable()
export class TeacherInstitutionsService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService,
  ) {}

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT ti."id", ti."teacherId", ti."role", ti."companyName", ti."companyAddress", ti."companyPhone", ti."companyEmail", ti."createdAt"
      FROM teacher_institutions ti
      `,
      {
        orderableColumn: [
          'id',
          'teacherId',
          'role',
          'companyName',
          'companyAddress',
          'companyPhone',
          'companyEmail',
        ],
        searchableColumn: [
          'id',
          'teacherId',
          'role',
          'companyName',
          'companyPhone',
          'companyEmail',
        ],
      },
      {
        ...params,
      },
    );

    return this.dataTable.execute();
  }

  async findOne(id: string) {
    const institution = await this.prisma.teacherInstitution.findUnique({
      where: { id },
    });

    if (!institution) {
      throw new BadRequestException(['Institution not found']);
    }

    return institution;
  }

  async create(createTeacherInstitutionDto: CreateTeacherInstitutionDto) {
    const teacherIsExists = await this.prisma.teacherInstitution.findFirst({
      where: { teacherId: createTeacherInstitutionDto.teacherId },
    });

    if (teacherIsExists) {
      throw new BadRequestException('Teachers may only have one institution');
    }

    const institution = await this.prisma.teacherInstitution.create({
      data: {
        ...createTeacherInstitutionDto,
      },
    });

    return institution;
  }

  async update(
    id: string,
    updateTeacherInstitutionDto: UpdateTeacherInstitutionDto,
  ) {
    const institution = await this.prisma.teacherInstitution.findUnique({
      where: { id },
    });
    if (!institution) {
      throw new BadRequestException('Institution not found');
    }

    return this.prisma.teacherInstitution.update({
      where: {
        id,
      },
      data: {
        ...updateTeacherInstitutionDto,
      },
    });
  }

  async remove(id: string) {
    const institution = await this.prisma.teacherInstitution.findUnique({
      where: { id },
    });
    if (!institution) {
      throw new BadRequestException('Institution not found');
    }

    return this.prisma.teacherInstitution.delete({
      where: {
        id,
      },
    });
  }
}
