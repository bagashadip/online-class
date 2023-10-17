import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '@utils/prisma/prisma.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { DataTableService } from '@/utils/datatable/datatable.service';
import { ChangeStatusCourseDto } from './dto/change-status-course.dto';
import { join } from 'path';
import HTMLtoDOCX from "html-to-docx";
import { promises as fs } from 'fs';
import { format } from 'date-fns';
import idLocale from 'date-fns/locale/id';

@Injectable()
export class CoursesService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService,
  ) {}

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT c."id", c."name", c."courseStatusId", c."courseCategoryId", cc."name" as "courseCategory", c."teacherId", 
      u."name" as "teacherName", c."placeId", p."name" as "placeName", 
      cs."name" as "status", c."description", c."type", c."studentRequirement", c."schedule", c."stateMentLetterFile",
      d."id" as "documentId", d."mediaFile" as "documentMediaFile", d."material" as "documentMaterial", d."status" as "documentStatus",
      c."isActive", c."rating", c."capacity", c."syllabus_file", c."assignmentletter", c."createdAt", c."updatedAt"
      FROM courses c
      JOIN course_categories cc on cc."id" = c."courseCategoryId"
      JOIN course_statuses cs on cs."id" = c."courseStatusId"
      JOIN places p on p."id" = c."placeId"
      JOIN teachers t on t."id" = c."teacherId"
      JOIN users u ON u."id" = t."userId"
      LEFT JOIN documentations d ON d."courseId" = c."id"`,
      {
        orderableColumn: ['id', 'name', 'address', 'createdAt'],
        searchableColumn: ['id', 'name', 'phone', 'address', 'status'],
        filterableColumn: ['id', 'name', 'phone', 'status', 'teacherId', 'courseStatusId', 'courseCategoryId', 'type']
      },
      {
        ...params,
      }
    );

    return this.dataTable.execute();
  }

  async findOne(id: string) {
    const course = await this.prisma.$queryRaw`
      SELECT c."id", c."name", c."courseStatusId", c."courseCategoryId", cc."name" as "courseCategory", c."teacherId", 
      u."name" as "teacherName", c."placeId", p."name" as "placeName",
      cs."name" as "status", c."description", c."type", c."studentRequirement", c."schedule", c."stateMentLetterFile",
      d."id" as "documentId", d."mediaFile" as "documentMediaFile", d."material" as "documentMaterial", d."status" as "documentStatus",
      c."isActive", c."rating", c."capacity", c."syllabus_file", c."assignmentletter", c."createdAt", c."updatedAt"
      FROM courses c 
      JOIN course_statuses cs ON cs."id" = c."courseStatusId"
      JOIN course_categories cc ON cc."id" = c."courseCategoryId"
      JOIN teachers t ON t."id" = c."teacherId"
      JOIN users u ON u."id" = t."userId"
      JOIN places p ON p."id" = c."placeId"
      LEFT JOIN documentations d ON d."courseId" = c."id"
      WHERE c."id" = CAST(${id} AS UUID)
    `;
    
    if (!course) {
      throw new BadRequestException('Course not found');
    }
    return course[0];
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
    const teacher = await this.prisma.teacher.findFirst({
      where: { id: createCourseDto.teacherId }
    });

    if (!teacher) {
      throw new BadRequestException('Teacher not found');
    }

    const category = await this.prisma.courseCategory.findFirst({
      where: { id: createCourseDto.courseCategoryId }
    });

    if (!category) {
      throw new BadRequestException('Category not found');
    }

    const place = await this.prisma.place.findFirst({
      where: { id: createCourseDto.placeId }
    });

    if (!place) {
      throw new BadRequestException('Place not found');
    }
    
    createCourseDto.isActive = false;
    createCourseDto.courseStatusId = 'pending';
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

  async changeStatus(id: string, changeStatusCourseDto: ChangeStatusCourseDto) {
    const status = await this.prisma.courseStatus.findUnique({
      where: { id: changeStatusCourseDto.status },
    });

    if (!status) {
      throw new BadRequestException('Status not found');
    }

    const courseUpdate = await this.prisma.course.update({
      where: {
        id,
      },
      data: {
        courseStatusId: changeStatusCourseDto.status,
      },
    });

    if (courseUpdate) {
      return {
        status: 1,
        message:
          'Status status has been updated to ' +
          changeStatusCourseDto.status,
      };
    }
  }

  async generateSuratTugas(id: string): Promise<Buffer> {
    try {
      const course = await this.prisma.course.findUnique({
        where: { id },
        include: {
          place: {
            select: {
              id: true,
              name: true
            }
          },
          teacher: {
            select: {
              id: true,
              identityNumber: true,
            }
          },
        }
      });

      if (!course) {
        throw new BadRequestException('Course not found');
      }
      
      if (course.courseStatusId !== 'verified_by_head') {
        throw new BadRequestException('Course should be verified by Head for generating Surat Tugas.');
      }

      const templatePath = join(__dirname, '../../../../', '../assets/templates/surat-tugas.html');
      let template = await fs.readFile(templatePath, 'utf8');
      if (!template) {
        throw new BadRequestException('Empty HTML template content');
      }

      let courseDate = null;
      if (course.schedule[0]) {
        const startDate = format(new Date(course.schedule[0]), 'dd MMMM yyyy',{ locale: idLocale });
        courseDate = startDate.toString();
      }

      if (course.schedule[1]) {
        const endDate = format(new Date(course.schedule[1]), 'dd MMMM yyyy',{ locale: idLocale });
        courseDate = courseDate + ' s/d ' + endDate.toString();
      }

      const releaseDate = format(new Date(), 'dd MMMM yyyy',{ locale: idLocale });
      let nikOrNibVal = null;
      let teacherOrCompany = null;
      
      template = template.replace(/{title}/g, '<b>'+course.name.toUpperCase()+'</b>');
      template = template.replace('{course_date}', courseDate);
      template = template.replace('{release_date}', releaseDate);
      if (course.place) {
        template = template.replace('{place}', course.place.name);
      }
      
      const isOrganization = await this.prisma.teacherOrganization.findFirst({
        where: {
          teacherId: course.teacherId
        }
      });

      if (!isOrganization) {
        nikOrNibVal = course.teacher.identityNumber;
        const teacher = await this.prisma.teacher.findUnique({
          where: {
            id: course.teacherId
          },
          include: {
            user: {
              select: {
                name: true
              }
            }
          }
        });

        if (!teacher) {
          teacherOrCompany = 'NOT FOUND';
        } else {
          teacherOrCompany = teacher.user.name;
        }
      } else {
        nikOrNibVal = isOrganization.nib;
        teacherOrCompany = isOrganization.companyName;
      }
      template = template.replace('{nik_or_nib_val}', nikOrNibVal)
      template = template.replace('{nik_or_nib}', isOrganization ? 'NIB' : 'NIK');
      template = template.replace('{individu_or_company}', teacherOrCompany);

      const { buffer } = await HTMLtoDOCX(template);
      return Buffer.from(buffer);
    } catch (error) {
      throw new BadRequestException(`${error.message}`);
    }

  }
}
