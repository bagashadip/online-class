import { BadRequestException, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '@/utils/prisma/prisma.service';
import { DataTableService } from '@/utils/datatable/datatable.service';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class PublicApiService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService,
  ) {}

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT c."id", c."name", c."courseStatusId", c."courseCategoryId", cc."name" as "courseCategory", cc."image", u."name" as "teacherName", c."description", p."name" as "placeName", c."type" as "classType", cs."name" as "status", cc."id" as "categoryId", c."schedule", c."isActive", c."createdAt" FROM courses c
      JOIN course_categories cc on cc."id" = c."courseCategoryId"
      JOIN course_statuses cs on cs."id" = c."courseStatusId"
      JOIN places p on p."id" = c."placeId"
      JOIN teachers t on t."id" = c."teacherId"
      JOIN users u on u."id" = t."userId"`,
      {
        orderableColumn: ['id', 'name', 'address', 'createdAt'],
        searchableColumn: ['name', 'phone', 'status', 'courseCategory'],
        filterableColumn: ['isActive', 'schedule', 'courseStatusId', 'courseCategoryId', 'classType', 'schedule'],
      },
      {
        ...params,
      },
    );

    return this.dataTable.execute();
  }

  async findOne(id: string) {
    const course = await this.prisma.$queryRaw`
      SELECT c."id", c."name", c."courseCategoryId", cc."name" as "courseCategory", cc."image", c."teacherId", u."name" as "teacherName", c."placeId", p."name" as "placeName", c."courseStatusId",
      cs."name" as "status", c."description", c."type", c."studentRequirement", c."schedule", c."stateMentLetterFile",
      c."isActive", c."rating", c."capacity", c."syllabus_file", c."createdAt", c."updatedAt"
      FROM courses c 
      JOIN course_statuses cs ON cs."id" = c."courseStatusId"
      JOIN course_categories cc ON cc."id" = c."courseCategoryId"
      JOIN teachers t ON t."id" = c."teacherId"
      JOIN users u ON u."id" = t."userId"
      JOIN places p ON p."id" = c."placeId"
      WHERE c."id" = CAST(${id} AS UUID)
    `;
    if (!course) {
      throw new BadRequestException('Course not found');
    }
    return course[0];
  }

  async verifyAccount(token: string) {
    try {
      const secretKey = process.env.JWT_EMAIL_TOKEN_SECRET;
      const decodedToken = jwt.verify(token, secretKey);
      const userId = decodedToken['userId'];
      const user = await this.prisma.user.findFirst({
        where: {
          id: userId
        }
      });

      if (user.isActive) {
        return {
          status: 1,
          message: 'Your account has been activated.'
        }
      }

      const updateUser = await this.prisma.user.update({
        where: {
          id: userId
        },
        data: {
          isActive: true
        }
      });

      if (updateUser) {
        return {
          status: 1,
          message: 'Your account has been activated.'
        }
      }
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new BadRequestException('Your verification link has expired.');
      } else {
        throw new BadRequestException('Token is invalid.');
      }
    }
    
  }

  async testQuery() {
    const course = await this.prisma.$queryRaw`
    SELECT c."id", c."name", c."courseStatusId", c."courseCategoryId", cc."name" as "courseCategory", c."teacherId", u."name" as "teacherName", c."placeId", p."name" as "placeName", cs."name" as "status", c."description", c."type", c."studentRequirement", c."schedule", c."stateMentLetterFile", d."id" as "documentId", d."mediaFile" as "documentMediaFile", d."material" as "documentMaterial", d."status" as "documentStatus", c."isActive", c."rating", c."capacity", c."syllabus_file", c."assignmentLetter", c."createdAt", c."updatedAt" 
    FROM courses c 
    JOIN course_categories cc on cc."id" = c."courseCategoryId" 
    JOIN course_statuses cs on cs."id" = c."courseStatusId" 
    JOIN places p on p."id" = c."placeId" 
    JOIN teachers t on t."id" = c."teacherId" 
    JOIN users u ON u."id" = t."userId" 
    LEFT JOIN documentations d ON d."courseId" = c."id" 
    WHERE (TO_TIMESTAMP(schedule[1], 'YYYY-MM-DD"T"HH24:MI:SS.USSTZD') + interval '7 hours')::DATE AT TIME ZONE 'Asia/Jakarta' = '2023-11-22'::DATE
    ORDER BY c."createdAt" DESC
    LIMIT 10 OFFSET 0;
    `;
    if (!course) {
      throw new BadRequestException('Course not found');
    }
    return course;
  }

  testDatatable(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT c."id", c."name", c."courseStatusId", c."courseCategoryId", cc."name" as "courseCategory", c."teacherId", u."name" as "teacherName", c."placeId", p."name" as "placeName", cs."name" as "status", c."description", c."type", c."studentRequirement", c."schedule", c."stateMentLetterFile", d."id" as "documentId", d."mediaFile" as "documentMediaFile", d."material" as "documentMaterial", d."status" as "documentStatus", c."isActive", c."rating", c."capacity", c."syllabus_file", c."assignmentLetter", c."createdAt", c."updatedAt" 
      FROM courses c 
      JOIN course_categories cc on cc."id" = c."courseCategoryId" 
      JOIN course_statuses cs on cs."id" = c."courseStatusId" 
      JOIN places p on p."id" = c."placeId" 
      JOIN teachers t on t."id" = c."teacherId" 
      JOIN users u ON u."id" = t."userId" 
      LEFT JOIN documentations d ON d."courseId" = c."id" 
      WHERE (TO_TIMESTAMP(schedule[1], 'YYYY-MM-DD"T"HH24:MI:SS.USSTZD') + interval '7 hours')::DATE AT TIME ZONE 'Asia/Jakarta' = '2023-11-22'::DATE
      `,
      {
        orderableColumn: ['id', 'name', 'address', 'createdAt'],
        searchableColumn: ['name', 'phone', 'status', 'courseCategory'],
        filterableColumn: ['isActive', 'schedule', 'courseStatusId', 'courseCategoryId', 'classType', 'schedule'],
      },
      {
        ...params,
      },
    );

    return this.dataTable.execute();
  }
}
