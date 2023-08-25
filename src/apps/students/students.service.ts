import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { PrismaService } from '@/utils/prisma/prisma.service';
import { DataTableService } from '@/utils/datatable/datatable.service';

@Injectable()
export class StudentsService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService
  ) {}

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

}
