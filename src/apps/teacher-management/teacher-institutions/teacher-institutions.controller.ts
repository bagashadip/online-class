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
import { TeacherInstitutionsService } from './teacher-institutions.service';
import { CreateTeacherInstitutionDto } from './dto/create-teacher-institution.dto';
import { UpdateTeacherInstitutionDto } from './dto/update-teacher-institution.dto';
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
import { TeacherInstitutionEntity } from './entities/teacher-institution.entity';
import { DataTableDto } from '@/utils/datatable/datatable.dto';

@Controller('teacher-institutions')
@ApiTags('Teacher-Institutions')
@ApiExcludeController()
@ApiBearerAuth('JWT')
export class TeacherInstitutionsController {
  constructor(
    private readonly teacherInstitutionsService: TeacherInstitutionsService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'user-management:teacher-institutions'])
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        data: {
          $ref: getSchemaPath(TeacherInstitutionEntity),
        },
        total: {
          type: 'number',
        },
      },
    },
  })
  findAll(@Query() query: DataTableDto) {
    return this.teacherInstitutionsService.findAll(query);
  }

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([
    Permissions.CREATE,
    'user-management:teacher-institutions',
  ])
  @ApiCreatedResponse({ type: TeacherInstitutionEntity })
  create(@Body() createTeacherInstitutionDto: CreateTeacherInstitutionDto) {
    return this.teacherInstitutionsService.create(createTeacherInstitutionDto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'user-management:teacher-institutions'])
  findOne(@Param('id') id: string) {
    return this.teacherInstitutionsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([
    Permissions.UPDATE,
    'user-management:teacher-institutions',
  ])
  update(
    @Param('id') id: string,
    @Body() updateTeacherInstitutionDto: UpdateTeacherInstitutionDto,
  ) {
    return this.teacherInstitutionsService.update(
      id,
      updateTeacherInstitutionDto,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([
    Permissions.DELETE,
    'user-management:teacher-institutions',
  ])
  remove(@Param('id') id: string) {
    return this.teacherInstitutionsService.remove(id);
  }
}
