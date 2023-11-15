import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  BadRequestException,
  Res,
  Request,
} from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CourseEntity } from './entities/course.entity';
import {
  ApiTags,
  ApiCreatedResponse,
  ApiOkResponse,
  getSchemaPath,
  ApiBearerAuth,
} from '@nestjs/swagger';
import {
  CheckPermissions,
  PermissionsGuard,
  Permissions,
} from '@utils/casl/permissions.guard';
import { JwtAuthGuard } from '@apps/auth/guards/jwt-auth.guard';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { ChangeStatusCourseDto } from './dto/change-status-course.dto';
import { Response } from 'express';
import { ExportDto } from './dto/export.dto';

@Controller('course-management')
@ApiTags('Course Management')
@ApiBearerAuth('JWT')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get('courses')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'course-management:courses'])
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        data: {
          $ref: getSchemaPath(CourseEntity),
        },
        total: {
          type: 'number',
        },
      },
    },
  })
  findAll(@Query() query: DataTableDto) {
    return this.coursesService.findAll(query);
  }

  @Get('courses/list')
  @UseGuards(JwtAuthGuard)
  list() {
    return this.coursesService.list();
  }

  @Get('course/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'course-management:courses'])
  @ApiOkResponse({ type: CourseEntity })
  findOne(@Param('id') id: string) {
    return this.coursesService.findOne(id);
  }

  @Post('course')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.CREATE, 'course-management:courses'])
  @ApiCreatedResponse({ type: CourseEntity })
  create(@Body() createCourseDto: CreateCourseDto) {
    return this.coursesService.create(createCourseDto);
  }

  @Patch('course/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.UPDATE, 'course-management:courses'])
  @ApiOkResponse({ type: CourseEntity })
  update(@Param('id') id: string, @Body() updateCourseDto: UpdateCourseDto) {
    return this.coursesService.update(id, updateCourseDto);
  }

  @Delete('course/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.DELETE, 'course-management:courses'])
  @ApiOkResponse({ type: CourseEntity })
  remove(@Param('id') id: string) {
    return this.coursesService.remove(id);
  }

  @Patch('course/change-status/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.UPDATE, 'course-management:courses'])
  @ApiCreatedResponse({ type: CourseEntity })
  changeStatus(
    @Param('id') id: string,
    @Body() changeStatusCourseDto: ChangeStatusCourseDto,
  ) {
    return this.coursesService.changeStatus(id, changeStatusCourseDto);
  }

  @Get('download-surat-tugas/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'course-management:courses'])
  async downloadSuratTugas(@Param('id') id: string, @Res() res: Response) {
    const buffer = await this.coursesService.generateSuratTugas(id);
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="surat-tugas.docx"',
    );
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    );

    res.end(buffer);
  }

  @Get('download-certificate/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'course-management:courses'])
  async downloadCertificate(
    @Request() req,
    @Res() res: Response,
    @Param('id') courseId: string,
  ) {
    const pdfBuffer = await this.coursesService.generateCertificate(
      req.user.id,
      courseId,
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=certificate.pdf',
    );

    res.end(pdfBuffer);
  }

  @Get('course-export')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'course-management:courses'])
  async export(@Res() res: Response, @Query() query: ExportDto) {
    const headers = [
      'Waktu Pengajuan',
      'Judul Sesi',
      'Nama Pengajar',
      'Status',
    ]; // Replace with your column names
    const sheetName = 'Sheet1';
    const buffer = await this.coursesService.export(query, headers, sheetName);

    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=sesi-kelas.xlsx',
    });

    res.send(buffer);
  }
}
