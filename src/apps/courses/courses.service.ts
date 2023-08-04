import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '@utils/prisma/prisma.service';
import { CreateCourseDto } from './dto/create-courses.dto';
import { UpdateCourseDto } from './dto/update-courses.dto';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { DataTableService } from '@/utils/datatable/datatable.service';

@Injectable()
export class CoursesService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService,
  ) {}

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT c."id", c."name", cc."name" as "courseCategory", c."description", p."name" as "placeName", c."isActive", c."createdAt" FROM courses c
      JOIN course_categories cc on cc."id" = c."courseCategoryId"
      JOIN places p on p."id" = c."placeId"
      JOIN teachers t on t."id" = c."teacherId"
      JOIN students s on s."id" = t."studentId"`,
      {
        orderableColumn: ['id', 'name', 'address', 'createdAt'],
        searchableColumn: ['id', 'name', 'phone', 'address'],
      },
      {
        ...params,
      },
    );

    return this.dataTable.execute();
  }

  async findOne(id: string) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) {
      throw new BadRequestException('Course not found');
    }
    return course;
  }

  async list() {
    return this.prisma.course.findMany({
      select: {
        id: true,
        name: true,
      },
    });
  }

  async create(createCourseDto: CreateCourseDto) {
    const courseIsExists = await this.prisma.course.findUnique({
      where: { id: createCourseDto.id },
    });

    if (courseIsExists) {
      throw new BadRequestException([
        'Course ' + createCourseDto.id + ' already exists',
      ]);
    }

    return this.prisma.course.create({
      data: {
        ...createCourseDto,
      },
    });
  }

  async update(id: string, updateCourseDto: UpdateCourseDto) {
    const courseIsExists = await this.prisma.course.findFirst({
      where: { id: updateCourseDto.id, NOT: { id } },
    });

    if (courseIsExists) {
      throw new BadRequestException(
        'Course ' + updateCourseDto.id + ' already exists',
      );
    }

    return this.prisma.course.update({
      where: {
        id,
      },
      data: {
        ...updateCourseDto,
      },
    });
  }

  async remove(id: string) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) {
      throw new BadRequestException('Course not found');
    }
    return this.prisma.course.delete({
      where: {
        id,
      },
    });
  }
}
