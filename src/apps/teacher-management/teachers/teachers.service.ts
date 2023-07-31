import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { DataTableDto } from '@/utils/DataTable/DataTable.dto';
import { PrismaService } from '@/utils/prisma/prisma.service';
import { DataTableService } from '@/utils/DataTable/DataTable.service';

@Injectable()
export class TeachersService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService
  ) {}

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT t."id", t."userId", t."gender", t."phone", t."birthPlace", t."birthDate", t."address", t."identityNumber", t."identityPicture", t."selfiePicture", t."lastEducation", t."university", t."faculty", t."experienceType", t."currentJob", t."cvDocument", t."createdAt"
      FROM teachers t`,
      {
        orderableColumn: [
          'id',
          'userId',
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
          'cvDocument'
        ],
        searchableColumn: [
          'id',
          'userId',
          'genre',
          'phone',
          'university',
          'faculty',
          'identityNumber'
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
}
