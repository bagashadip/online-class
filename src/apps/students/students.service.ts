import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { PrismaService } from '@/utils/prisma/prisma.service';
import { DataTableService } from '@/utils/datatable/datatable.service';
import { DataTableDto } from '@/utils/datatable/datatable.dto';

@Injectable()
export class StudentsService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService
  ) {}

  findAll(params?: DataTableDto) {
    this.dataTable.fromQuery(
      `
      SELECT s."id", s."userId", u."name" as "studentName", u."email" as "studentEmail", s."identityNumber", s."birthDate", s."gender", u."createdAt"
      FROM students s 
      JOIN users u ON s."userId" = u."id"`,
      {
        orderableColumn: [
          'id',
          'userId',
          'studentName',
          'studentEmail',
          'genre',
          'birthDate',
          'identityNumber',
          'createdAt'
        ],
        searchableColumn: [
          'id',
          'userId',
          'studentName',
          'studentEmail',
          'genre',
          'birthDate',
          'identityNumber',
        ]
      },
      {
        ...params
      }
    );

    return this.dataTable.execute();
  }

  async findOne(id: string) {
    const student = await this.prisma.student.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            name: true,
            email: true
          },
        },
      },
    });

    if (!student) {
      throw new BadRequestException(['Student not found']);
    }

    return student;
  }

  async create(createStudentDto: CreateStudentDto) {
    const userIsExist = await this.prisma.student.findUnique({
      where: { userId: createStudentDto.userId }
    });

    if (userIsExist) {
      throw new BadRequestException('User already exists');
    }

    if (createStudentDto.userId) {
      const user = await this.prisma.user.findFirst({
        where: { id: createStudentDto.userId }
      });

      if (!user) {
        throw new BadRequestException('User not found');
      }
    }

    const student = await this.prisma.student.create({
      data: {
        ...createStudentDto
      }
    });

    return student;
  }

  async update(id: string, updateStudentDto: UpdateStudentDto) {
    const student = await this.prisma.student.findUnique({ where: { id }});
    if (!student) {
      throw new BadRequestException('Student not found');
    }
    
    return this.prisma.student.update({
      where: {
        id,
      },
      data: {
        ...updateStudentDto
      }
    })
  }

  async remove(id: string) {
    const student = await this.prisma.student.findUnique({ where: { id }});
    if (!student) {
      throw new BadRequestException('Student not found');
    }
    return this.prisma.student.delete({
      where: {
        id
      }
    });
  }

}
