import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { PrismaService } from '@/utils/prisma/prisma.service';
import { DataTableService } from '@/utils/datatable/datatable.service';
import { UpdateStatusTeacherDto } from './dto/update-status-teacher.dto';

@Injectable()
export class TeachersService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService
  ) {}

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT t."id", t."userId", u."name", t."gender", t."phone", t."birthPlace", t."birthDate", t."address", t."identityNumber", t."identityPicture", t."selfiePicture", t."lastEducation", t."university", t."faculty", t."experienceType", t."currentJob", t."cvDocument", t."status", t."registerType", t."createdAt"
      FROM teachers t JOIN users u ON t."userId" = u."id"`,
      {
        orderableColumn: [
          'id',
          'userId',
          'name',
          'genre',
          'phone',
          'birthPlace',
          'birthDate',
          'address',
          'identityNumber',
          'identityPicture',
          'selfiePicture',
          'lastEducation',
          'university',
          'faculty',
          'experienceType',
          'currentJob',
          'cvDocument',
          'status',
          'registerType'
        ],
        searchableColumn: [
          'id',
          'userId',
          'name',
          'genre',
          'phone',
          'university',
          'faculty',
          'identityNumber',
          'status',
          'registerType'
        ]
      },
      {
        ...params
      }
    );

    return this.dataTable.execute();
  }

  async findOne(id: string) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            name: true,
            email: true
          },
        },
        teacherOrganizations: true,
        teacherCertificates: true,
        teacherInstitutions: true
      },
    });

    if (!teacher) {
      throw new BadRequestException(['Teacher not found']);
    }

    return teacher;
  }

  async create(createTeacherDto: CreateTeacherDto) {
    const userIsExists = await this.prisma.teacher.findUnique({
      where: { userId: createTeacherDto.userId }
    });

    if (userIsExists) {
      throw new BadRequestException('User already exists');
    }
    
    if (createTeacherDto.userId) {
      const user = await this.prisma.user.findFirst({
        where: { id: createTeacherDto.userId }
      });

      if (!user) {
        throw new BadRequestException('User not found');
      }
    }

    const teacher = await this.prisma.teacher.create({
      data: {
        ...createTeacherDto
      }
    });

    return teacher;
  }

  async update(id: string, updateTeacherDto: UpdateTeacherDto) {
    const teacher = await this.prisma.teacher.findUnique({ where: { id }});
    if (!teacher) {
      throw new BadRequestException('Teacher not found');
    }
    
    return this.prisma.teacher.update({
      where: {
        id,
      },
      data: {
        ...updateTeacherDto
      }
    })
  }

  async remove(id: string) {
    const teacher = await this.prisma.teacher.findUnique({ where: { id }});
    if (!teacher) {
      throw new BadRequestException('Teacher not found');
    }
    return this.prisma.teacher.delete({
      where: {
        id
      }
    });
  }

  async changeStatus(id: string, updateStatusTeacherDto: UpdateStatusTeacherDto) {
    const teacher = await this.prisma.teacher.findUnique({ where: { id }});
    if (!teacher) {
      throw new BadRequestException('Teacher not found');
    }

    if (updateStatusTeacherDto.status === 'verified_by_head') {
      const user = await this.prisma.user.findUnique({ where: { id: teacher.userId }});
      if (!user) {
        throw new BadRequestException('User not found');
      }

      await this.prisma.user.update({
        where: {
          id: teacher.userId
        },
        data: {
          isActive: true
        }
      })
    }

    let teacherUpdate = await this.prisma.teacher.update({
      where: {
        id,
      },
      data: {
        ...updateStatusTeacherDto
      }
    });

    if (teacherUpdate) {
      return {
        status: 1,
        message: 'Status has been updated to ' + updateStatusTeacherDto.status
      }
    }
    
  }
}
