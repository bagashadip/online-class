import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateDocumentationDto } from './dto/create-documentation.dto';
import { UpdateDocumentationDto } from './dto/update-documentation.dto';
import { PrismaService } from '@/utils/prisma/prisma.service';
import { DataTableService } from '@/utils/datatable/datatable.service';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { ChangeStatusDocumentationDto } from './dto/change-status-documentation.dto';

@Injectable()
export class DocumentationsService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService,
  ) {}

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT d."id", d."courseId", c."name" as "courseName", c."type" as "courseType", c."schedule" as "courseSchedule", 
      d."mediaFile", d."material", d."status", p."name" as "placeName", u."name" as "teacherName", d."createdAt" 
      FROM documentations d
      JOIN courses c ON c."id" = d."courseId"
      JOIN teachers t ON t."id" = c."teacherId"
      JOIN places p ON p."id" = c."placeId"
      JOIN users u ON u."id" = t."userId"
      `,
      {
        orderableColumn: [
          'id',
          'courseId',
          'courseName',
          'teacherName',
          'status',
          'createdAt',
        ],
        searchableColumn: ['courseName', 'teacherName', 'status'],
      },
      {
        ...params,
      },
    );

    return this.dataTable.execute();
  }

  async findOne(id: string) {
    const documentation = await this.prisma.$queryRaw`
      SELECT d."id", d."courseId", c."name" as "courseName", c."type" as "courseType", c."schedule" as "courseSchedule", 
      d."mediaFile", d."material", d."status", p."name" as "placeName", u."name" as "teacherName", d."createdAt" 
      FROM documentations d
      JOIN courses c ON c."id" = d."courseId"
      JOIN teachers t ON t."id" = c."teacherId"
      JOIN places p ON p."id" = c."placeId"
      JOIN users u ON u."id" = t."userId"
      WHERE d."id" = CAST(${id} AS UUID)
    `;

    if (!documentation) {
      throw new BadRequestException('Documentation not found');
    }
    return documentation[0];
  }

  async create(createDocumentationDto: CreateDocumentationDto) {
    const course = await this.prisma.course.findUnique({
      where: { id: createDocumentationDto.courseId },
    });

    if (!course) {
      throw new BadRequestException('Course not found');
    }

    return this.prisma.documentation.create({
      data: {
        ...createDocumentationDto,
      },
    });
  }

  async update(id: string, updateDocumentationDto: UpdateDocumentationDto) {
    const course = await this.prisma.course.findUnique({
      where: { id: updateDocumentationDto.courseId },
    });

    if (!course) {
      throw new BadRequestException('Course not found');
    }

    return this.prisma.documentation.update({
      where: {
        id,
      },
      data: {
        ...updateDocumentationDto,
      },
    });
  }

  async remove(id: string) {
    const documentation = await this.prisma.documentation.findUnique({
      where: { id },
    });
    if (!documentation) {
      throw new BadRequestException('Documentation not found');
    }
    return this.prisma.documentation.delete({
      where: {
        id,
      },
    });
  }

  async changeStatus(
    id: string,
    changeStatusDocumentationDto: ChangeStatusDocumentationDto,
  ) {
    const documentation = await this.prisma.documentation.update({
      where: {
        id,
      },
      data: {
        status: changeStatusDocumentationDto.status,
      },
    });

    if (documentation) {
      return {
        status: 1,
        message:
          'Status status has been updated to ' +
          changeStatusDocumentationDto.status,
      };
    }
  }
}
