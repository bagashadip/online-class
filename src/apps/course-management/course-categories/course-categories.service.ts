import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '@utils/prisma/prisma.service';
import { CreateCourseCategoryDto } from './dto/create-course-category.dto';
import { UpdateCourseCategoryDto } from './dto/update-course-category.dto';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { DataTableService } from '@/utils/datatable/datatable.service';

@Injectable()
export class CourseCategoriesService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService,
  ) {}

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT cc."id", cc."name", cc."createdAt" FROM course_categories cc WHERE cc."isActive" = true`,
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
    return this.prisma.courseCategory.findMany({
      select: {
        id: true,
        name: true,
      },
      where: {
        isActive: true
      }
    });
  }

  async findOne(id: string) {
    const category = await this.prisma.courseCategory.findUnique({ where: { id } });
    if (!category) {
      throw new BadRequestException('Category not found');
    }
    return category;
  }

  async create(createCourseCategoryDto: CreateCourseCategoryDto) {
    return this.prisma.courseCategory.create({
      data: {
        ...createCourseCategoryDto,
      },
    });
  }

  async update(id: string, updateCourseCategoryDto: UpdateCourseCategoryDto) {
    const categoryIsExists = await this.prisma.courseCategory.findFirst({
      where: { id: updateCourseCategoryDto.id, NOT: { id } },
    });

    if (categoryIsExists) {
      throw new BadRequestException(
        'Category ' + updateCourseCategoryDto.id + ' already exists',
      );
    }

    return this.prisma.courseCategory.update({
      where: {
        id,
      },
      data: {
        ...updateCourseCategoryDto,
      },
    });
  }

  async remove(id: string) {
    const category = await this.prisma.courseCategory.findUnique({ where: { id } });
    if (!category) {
      throw new BadRequestException('Category not found');
    }
    return this.prisma.courseCategory.delete({
      where: {
        id,
      },
    });
  }
}
