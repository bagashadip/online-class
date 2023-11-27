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
} from '@nestjs/common';
import { TeacherCertificatesService } from './teacher-certificates.service';
import { CreateTeacherCertificateDto } from './dto/create-teacher-certificate.dto';
import { UpdateTeacherCertificateDto } from './dto/update-teacher-certificate.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiExcludeController,
  ApiOkResponse,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '@/apps/auth/guards/jwt-auth.guard';
import {
  CheckPermissions,
  Permissions,
  PermissionsGuard,
} from '@/utils/casl/permissions.guard';
import { TeacherCertificateEntity } from './entities/teacher-certificate.entity';
import { DataTableDto } from '@/utils/datatable/datatable.dto';

@Controller('teacher-certificates')
@ApiTags('Teacher-Certificates')
@ApiExcludeController()
@ApiBearerAuth('JWT')
export class TeacherCertificatesController {
  constructor(
    private readonly teacherCertificatesService: TeacherCertificatesService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'user-management:teacher-certificates'])
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        data: {
          $ref: getSchemaPath(TeacherCertificateEntity),
        },
        total: {
          type: 'number',
        },
      },
    },
  })
  findAll(@Query() query: DataTableDto) {
    return this.teacherCertificatesService.findAll(query);
  }

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([
    Permissions.CREATE,
    'user-management:teacher-certificates',
  ])
  @ApiCreatedResponse({ type: TeacherCertificateEntity })
  create(@Body() createTeacherCertificateDto: CreateTeacherCertificateDto) {
    return this.teacherCertificatesService.create(createTeacherCertificateDto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'user-management:teacher-certificates'])
  findOne(@Param('id') id: string) {
    return this.teacherCertificatesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([
    Permissions.UPDATE,
    'user-management:teacher-certificates',
  ])
  update(
    @Param('id') id: string,
    @Body() updateTeacherCertificateDto: UpdateTeacherCertificateDto,
  ) {
    return this.teacherCertificatesService.update(
      id,
      updateTeacherCertificateDto,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([
    Permissions.DELETE,
    'user-management:teacher-certificates',
  ])
  remove(@Param('id') id: string) {
    return this.teacherCertificatesService.remove(id);
  }
}
