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
  Res,
  UseInterceptors,
  UploadedFile,
  Request
} from '@nestjs/common';
import { TeachersService } from './teachers.service';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiExcludeController,
  ApiExcludeEndpoint,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import {
  CheckPermissions,
  Permissions,
  PermissionsGuard,
} from '@/utils/casl/permissions.guard';
import { TeacherEntity } from './entities/teacher.entity';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { UpdateStatusTeacherDto } from './dto/update-status-teacher.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { ExportDto } from './dto/export.dto';
import { Response } from 'express';

@Controller('teachers')
@ApiTags('Teachers')
// @ApiExcludeController()
@ApiBearerAuth('JWT')
export class TeachersController {
  constructor(
    private readonly teachersService: TeachersService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'teacher-management:teachers'])
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        data: {
          $ref: getSchemaPath(TeacherEntity),
        },
        total: {
          type: 'number',
        },
      },
    },
  })
  findAll(@Query() query: DataTableDto) {
    return this.teachersService.findAll(query);
  }

  @Post()
  @ApiExcludeEndpoint()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.CREATE, 'teacher-management:teachers'])
  @ApiCreatedResponse({ type: TeacherEntity })
  create(@Body() createTeacherDto: CreateTeacherDto) {
    return this.teachersService.create(createTeacherDto);
  }

  @Get('export')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'teacher-management:teachers'])
  async export(@Res() res: Response, @Query() query: ExportDto) {
    const headers = [
      'Waktu Pengajuan',
      'Nama Lengkap',
      'Jenis Pengajar',
      'Status',
    ]; // Replace with your column names
    const sheetName = 'Sheet1';
    const buffer = await this.teachersService.export(query, headers, sheetName);

    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=pengajar.xlsx',
    });

    res.send(buffer);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'teacher-management:teachers'])
  @ApiCreatedResponse({ type: TeacherEntity })
  findOne(@Param('id') id: string) {
    return this.teachersService.findOne(id);
  }

  @Patch(':id')
  @ApiExcludeEndpoint()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.UPDATE, 'teacher-management:teachers'])
  @ApiCreatedResponse({ type: TeacherEntity })
  update(@Param('id') id: string, @Body() updateTeacherDto: UpdateTeacherDto) {
    return this.teachersService.update(id, updateTeacherDto);
  }

  @Delete(':id')
  @ApiExcludeEndpoint()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.DELETE, 'teacher-management:teachers'])
  @ApiCreatedResponse({ type: TeacherEntity })
  remove(@Param('id') id: string) {
    return this.teachersService.remove(id);
  }

  @Patch('change-status/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.UPDATE, 'teacher-management:teachers'])
  @ApiCreatedResponse({ type: TeacherEntity })
  changeStatus(
    @Param('id') id: string,
    @Body() updateStatusTeacherDto: UpdateStatusTeacherDto
  ) {
    return this.teachersService.changeStatus(id, updateStatusTeacherDto);
  }
}
