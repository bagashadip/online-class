import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { PrismaService } from '@/utils/prisma/prisma.service';
import { DataTableService } from '@/utils/datatable/datatable.service';
import { UpdateStatusTeacherDto } from './dto/update-status-teacher.dto';
import { SmtpEmailService } from '@/utils/smtp/smtp-email.service';
import { Workbook, Worksheet } from 'exceljs';
import { ExportDto } from './dto/export.dto';

@Injectable()
export class TeachersService {
  constructor(
    private prisma: PrismaService,
    private dataTable: DataTableService,
    private smtpEmailService: SmtpEmailService,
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
          'registerType',
          'createdAt',
        ],
        searchableColumn: ['name', 'status', 'registerType'],
        filterableColumn: ['status'],
      },
      {
        ...params,
      },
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
            email: true,
          },
        },
        teacherOrganization: true,
        teacherCertificate: true,
        teacherInstitution: true,
      },
    });

    if (!teacher) {
      throw new BadRequestException(['Teacher not found']);
    }

    return teacher;
  }

  async create(createTeacherDto: CreateTeacherDto) {
    const userIsExists = await this.prisma.teacher.findUnique({
      where: { userId: createTeacherDto.userId },
    });

    if (userIsExists) {
      throw new BadRequestException('User already exists');
    }

    if (createTeacherDto.userId) {
      const user = await this.prisma.user.findFirst({
        where: { id: createTeacherDto.userId },
      });

      if (!user) {
        throw new BadRequestException('User not found');
      }
    }

    const teacher = await this.prisma.teacher.create({
      data: {
        ...createTeacherDto,
      },
    });

    return teacher;
  }

  async update(id: string, updateTeacherDto: UpdateTeacherDto) {
    const teacher = await this.prisma.teacher.findUnique({ where: { id } });
    if (!teacher) {
      throw new BadRequestException('Teacher not found');
    }

    return this.prisma.teacher.update({
      where: {
        id,
      },
      data: {
        ...updateTeacherDto,
      },
    });
  }

  async remove(id: string) {
    const teacher = await this.prisma.teacher.findUnique({ where: { id } });
    if (!teacher) {
      throw new BadRequestException('Teacher not found');
    }
    return this.prisma.teacher.delete({
      where: {
        id,
      },
    });
  }

  async changeStatus(
    id: string,
    updateStatusTeacherDto: UpdateStatusTeacherDto,
  ) {
    const teacher = await this.prisma.teacher.findUnique({ where: { id } });
    if (!teacher) {
      throw new BadRequestException('Teacher not found');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: teacher.userId },
    });
    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (updateStatusTeacherDto.status === 'verified_by_head') {
      await this.prisma.user.update({
        where: {
          id: teacher.userId,
        },
        data: {
          isActive: true,
        },
      });

      /* Send verification email */
      const email = user.email;
      const subject = 'Pengajuan Pendaftaran Menjadi Pengajar Disetujui';
      const templateName = 'teacher-register-approved';
      const params = {
        teacher_name: user.name,
        link_login: `${process.env.PORTAL_URL}/pengajar/login`,
      };
      const sendActivationEmail = await this.smtpEmailService.sendEmail(
        email,
        subject,
        params,
        templateName,
      );
      /* End Send verification email */
    }

    if (updateStatusTeacherDto.status === 'reject') {
      /* Send verification email */
      const email = user.email;
      const subject = 'Pengajuan Pendaftaran Menjadi Pengajar Ditolak';
      const templateName = 'teacher-register-reject';
      const params = {
        teacher_name: user.name,
        link_pengajar: `${process.env.PORTAL_URL}/pengajar`,
      };
      const sendActivationEmail = await this.smtpEmailService.sendEmail(
        email,
        subject,
        params,
        templateName,
      );
      /* End Send verification email */
    }

    let teacherUpdate = await this.prisma.teacher.update({
      where: {
        id,
      },
      data: {
        ...updateStatusTeacherDto,
      },
    });

    if (teacherUpdate) {
      return {
        status: 1,
        message: 'Status has been updated to ' + updateStatusTeacherDto.status,
      };
    }
  }

  async export(params?: ExportDto, headers?: string[], sheetName?: string) {
    const count = await this.prisma.course.count();
    params['perPage'] = count;
    this.dataTable.fromQuery(
      `
      SELECT t."createdAt", u."name", t."registerType", t."status"
      FROM teachers t JOIN users u ON t."userId" = u."id"`,
      {
        orderableColumn: [
          'id',
          'userId',
          'name',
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
          'registerType',
          'createdAt',
        ],
        searchableColumn: ['name', 'status', 'registerType'],
        filterableColumn: ['status', 'name', 'registerType'],
      },
      {
        ...params,
      },
    );

    const result = await this.dataTable.execute();
    const data = result.data;
    const workbook = new Workbook();
    const worksheet: Worksheet = workbook.addWorksheet(sheetName);

    // Add headers
    const headerRow = worksheet.addRow(headers);
    headerRow.font = { bold: true };
    headerRow.alignment = { horizontal: 'center' };

    // Add data
    data.forEach((row) => {
      const rowData = Object.values(row);
      worksheet.addRow(rowData);
    });

    // Create a buffer with the Excel file
    const buffer = await workbook.xlsx.writeBuffer();

    return buffer as any;
  }
}
