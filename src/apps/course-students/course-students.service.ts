import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateCourseStudentDto } from './dto/create-course-student.dto';
import { UpdateCourseStudentDto } from './dto/update-course-student.dto';
import { PrismaService } from '@/utils/prisma/prisma.service';
import { DataTableService } from '@/utils/datatable/datatable.service';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { ChangeStatusCourseDto } from '../course-management/courses/dto/change-status-course.dto';
import { ChangeStatusDto } from './dto/change-status.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';

@Injectable()
export class CourseStudentsService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService,
  ) {}

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT cs."id", cs."courseId", c."name" as "courseName", cc."name" as "categoryName",
      cs."studentId", u."name" as "studentName",
      cs."additionalDocument", cs."status" as "courseStatus", cs."rating",
      cs."createdAt" 
      FROM course_students cs
      JOIN courses c on c."id" = cs."courseId"
      JOIN course_categories cc on cc."id" = c."courseCategoryId"
      JOIN students s on s."id" = cs."studentId"
      JOIN users u on u."id" = s."userId"`,
      {
        orderableColumn: [
          'studentName',
          'courseName',
          'categoryName',
          'courseStatus',
          'createdAt',
        ],
        searchableColumn: [
          'studentName',
          'courseName',
          'categoryName',
          'courseStatus',
        ],
      },
      {
        ...params,
      },
    );

    return this.dataTable.execute();
  }

  async findOne(id: string) {
    const courseStudent = await this.prisma.$queryRaw`
      SELECT cs."id", cs."courseId", c."name" as "courseName", cs."studentId", u."name" as "studentName",
      cs."status", cs."additionalDocument", cs."rating", cs."createdAt"
      FROM course_students cs
      JOIN courses c ON c."id" = cs."courseId"
      JOIN students s ON s."id" = cs."studentId"
      JOIN users u ON u."id" = s."userId"
      WHERE cs."id" = CAST(${id} AS UUID)
    `;
    
    if (!courseStudent) {
      throw new BadRequestException('Course not found');
    }
    
    return courseStudent[0];
  }

  async create(createCourseStudentDto: CreateCourseStudentDto) {
    const course = await this.prisma.course.findFirst({
      where: { id: createCourseStudentDto.courseId },
    });

    if (!course) {
      throw new BadRequestException('Course not found');
    }

    const student = await this.prisma.student.findFirst({
      where: { id: createCourseStudentDto.studentId },
    });

    if (!student) {
      throw new BadRequestException('Student not found');
    }

    const isRegisteredCourse = await this.prisma.courseStudent.findFirst({
      where: {
        courseId: createCourseStudentDto.courseId,
        studentId: createCourseStudentDto.studentId
      }
    });

    if (isRegisteredCourse) {
      throw new BadRequestException('You are registered in this class.')
    }
    
    return this.prisma.courseStudent.create({
      data: {
        ...createCourseStudentDto,
      },
    });
  }

  async update(id: string, updateCourseStudentDto: UpdateCourseStudentDto) {
    const courseStudentIsExists = await this.prisma.courseStudent.findFirst({
      where: { id: id },
    });

    if (!courseStudentIsExists) {
      throw new BadRequestException('Course student not found');
    }

    return this.prisma.courseStudent.update({
      where: {
        id,
      },
      data: {
        ...updateCourseStudentDto,
      },
    });
  }

  async remove(id: string) {
    const courseStudent = await this.prisma.courseStudent.findUnique({
      where: { id },
    });
    if (!courseStudent) {
      throw new BadRequestException('Course student not found');
    }
    return this.prisma.courseStudent.delete({
      where: {
        id,
      },
    });
  }

  async changeStatus(id: string, changeStatusDto: ChangeStatusDto) {
    const courseStudentUpdate = await this.prisma.courseStudent.update({
      where: {
        id,
      },
      data: {
        status: changeStatusDto.status,
      },
    });

    if (courseStudentUpdate) {
      return {
        status: 1,
        message: 'Status status has been updated to ' + changeStatusDto.status,
      };
    }
  }

  async updateRating(userId: string, courseId: string, updateRatingDto: UpdateRatingDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        id: userId
      },
      include: {
        student: true
      }
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const courseStudent = await this.prisma.courseStudent.findFirst({
      where: {
        studentId: user.student.id,
        courseId: courseId
      }
    });

    if (!courseStudent) {
      throw new BadRequestException('Course not found.');
    }
    
    const courseStudentUpddate = await this.prisma.courseStudent.update({
      where: {
        id: courseStudent.id,
      },
      data: {
        rating: updateRatingDto.rating,
      },
    });

    if (courseStudentUpddate) {
      const course = await this.prisma.course.findFirst({
        where: {
          id: courseId
        }
      });

      const ratingAvg = await this.prisma.courseStudent.aggregate({
        _avg: {
          rating: true
        },
        where: {
          courseId: courseId,
          rating: {
            not: 0
          }
        }
      });

      const updateCourseRating = await this.prisma.course.update({
        where: {
          id: courseId
        },
        data: {
          rating: ratingAvg._avg.rating
        }
      });

      return {
        message: 'Course rating updated.',
        statusCode: 200
      }
    }
  }
}
