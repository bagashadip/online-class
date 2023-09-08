import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '@utils/prisma/prisma.service';
import { CreateCourseStatusDto } from './dto/create-course-status.dto';
import { UpdateCourseStatusDto } from './dto/update-course-status.dto';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { DataTableService } from '@/utils/datatable/datatable.service';

@Injectable()
export class CourseStatusesService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService,
  ) {}

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT cs."id", cs."name", cs."createdAt" FROM course_statuses cs`,
      {
        orderableColumn: ['id', 'name', 'createdAt'],
        searchableColumn: ['id', 'name'],
      },
      {
        ...params,
      },
    );

    return this.dataTable.execute();
  }

  list() {
    return this.prisma.courseStatus.findMany({
      select: {
        id: true,
        name: true,
      },
    });
  }

  async findOne(id: string) {
    const status = await this.prisma.courseStatus.findUnique({ where: { id } });
    if (!status) {
      throw new BadRequestException('Status not found');
    }
    return status;
  }

  async create(createCourseStatusDto: CreateCourseStatusDto) {
    const statusIsExists = await this.prisma.courseStatus.findUnique({
      where: { id: createCourseStatusDto.id },
    });

    if (statusIsExists) {
      throw new BadRequestException(
        'Status ' + createCourseStatusDto.id + ' already exists',
      );
    }

    return this.prisma.courseStatus.create({
      data: {
        ...createCourseStatusDto,
      },
    });
  }

  async update(id: string, updateCourseStatusDto: UpdateCourseStatusDto) {
    const statusIsExists = await this.prisma.courseStatus.findFirst({
      where: { id: updateCourseStatusDto.id, NOT: { id } },
    });

    if (statusIsExists) {
      throw new BadRequestException(
        'Status ' + updateCourseStatusDto.id + ' already exists',
      );
    }

    return this.prisma.courseStatus.update({
      where: {
        id,
      },
      data: {
        ...updateCourseStatusDto,
      },
    });
  }

  async remove(id: string) {
    const status = await this.prisma.courseStatus.findUnique({ where: { id } });
    if (!status) {
      throw new BadRequestException('Status not found');
    }
    return this.prisma.courseStatus.delete({
      where: {
        id,
      },
    });
  }
}
