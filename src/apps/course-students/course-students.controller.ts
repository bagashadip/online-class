import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  Request,
  Res,
} from '@nestjs/common';
import { CourseStudentsService } from './course-students.service';
import { CreateCourseStudentDto } from './dto/create-course-student.dto';
import { UpdateCourseStudentDto } from './dto/update-course-student.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  CheckPermissions,
  Permissions,
  PermissionsGuard,
} from '@/utils/casl/permissions.guard';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { CourseStudentEntity } from './entities/course-student.entity';
import { ChangeStatusDto } from './dto/change-status.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { Response } from 'express';
import { ExportDto } from './dto/export.dto';

@Controller('course-students')
@ApiTags('Course Students')
@ApiBearerAuth('JWT')
export class CourseStudentsController {
  constructor(private readonly courseStudentsService: CourseStudentsService) {}

  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'course-students:course-students'])
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        data: {
          $ref: getSchemaPath(CourseStudentEntity),
        },
        total: {
          type: 'number',
        },
      },
    },
  })
  findAll(@Query() query: DataTableDto, @Request() req) {
    return this.courseStudentsService.findAll(query, req.user.id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.CREATE, 'course-students:course-students'])
  @ApiCreatedResponse({ type: CourseStudentEntity })
  create(@Body() createCourseStudentDto: CreateCourseStudentDto) {
    return this.courseStudentsService.create(createCourseStudentDto);
  }

  @Get('export')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'course-students:course-students'])
  async export(
    @Res() res: Response,
    @Query() query: ExportDto,
    @Request() req,
  ) {
    const headers = [
      'Waktu Pengajuan',
      'Nama Peserta',
      'Judul Sesi Kelas',
      'Status',
    ]; // Replace with your column names
    const sheetName = 'Sheet1';
    const buffer = await this.courseStudentsService.export(
      query,
      headers,
      sheetName,
      req.user.id,
    );

    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=peserta-kelas.xlsx',
    });

    res.send(buffer);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'course-students:course-students'])
  @ApiOkResponse({ type: CourseStudentEntity })
  findOne(@Param('id') id: string) {
    return this.courseStudentsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.UPDATE, 'course-students:course-students'])
  @ApiOkResponse({ type: CourseStudentEntity })
  update(
    @Param('id') id: string,
    @Body() updateCourseStudentDto: UpdateCourseStudentDto,
  ) {
    return this.courseStudentsService.update(id, updateCourseStudentDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.DELETE, 'course-students:course-students'])
  @ApiOkResponse({ type: CourseStudentEntity })
  remove(@Param('id') id: string) {
    return this.courseStudentsService.remove(id);
  }

  @Patch('change-status/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.UPDATE, 'course-students:course-students'])
  @ApiCreatedResponse({ type: CourseStudentEntity })
  changeStatus(
    @Param('id') id: string,
    @Body() changeStatusDto: ChangeStatusDto,
  ) {
    return this.courseStudentsService.changeStatus(id, changeStatusDto);
  }

  @Patch('update-rating/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.UPDATE, 'course-students:course-students'])
  @ApiCreatedResponse({ type: CourseStudentEntity })
  updateRating(
    @Param('id') courseId: string,
    @Request() req,
    @Body() updateRatingDto: UpdateRatingDto,
  ) {
    return this.courseStudentsService.updateRating(
      req.user.id,
      courseId,
      updateRatingDto,
    );
  }

  @Get('download-certificate/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'course-students:course-students'])
  async downloadCertificate(
    @Request() req,
    @Res() res: Response,
    @Param('id') courseId: string,
  ) {
    const pdfBuffer = await this.courseStudentsService.generateCertificate(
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
}
