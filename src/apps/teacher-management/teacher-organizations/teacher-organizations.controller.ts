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
import { TeacherOrganizationsService } from './teacher-organizations.service';
import { CreateTeacherOrganizationDto } from './dto/create-teacher-organization.dto';
import { UpdateTeacherOrganizationDto } from './dto/update-teacher-organization.dto';
import {
  ApiBearerAuth,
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
import { TeacherOrganizationEntity } from './entities/teacher-organization.entity';
import { DataTableDto } from '@/utils/datatable/datatable.dto';

@Controller('teacher-organizations')
@ApiTags('Teacher-Organizations')
@ApiExcludeController()
@ApiBearerAuth('JWT')
export class TeacherOrganizationsController {
  constructor(
    private readonly teacherOrganizationsService: TeacherOrganizationsService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'user-management:teacher-organizations'])
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        data: {
          $ref: getSchemaPath(TeacherOrganizationEntity),
        },
        total: {
          type: 'number',
        },
      },
    },
  })
  findAll(@Query() query: DataTableDto) {
    return this.teacherOrganizationsService.findAll(query);
  }

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([
    Permissions.CREATE,
    'user-management:teacher-organizations',
  ])
  create(@Body() createTeacherOrganizationDto: CreateTeacherOrganizationDto) {
    return this.teacherOrganizationsService.create(
      createTeacherOrganizationDto,
    );
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'user-management:teacher-organizations'])
  findOne(@Param('id') id: string) {
    return this.teacherOrganizationsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([
    Permissions.UPDATE,
    'user-management:teacher-organizations',
  ])
  update(
    @Param('id') id: string,
    @Body() updateTeacherOrganizationDto: UpdateTeacherOrganizationDto,
  ) {
    return this.teacherOrganizationsService.update(
      id,
      updateTeacherOrganizationDto,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([
    Permissions.DELETE,
    'user-management:teacher-organizations',
  ])
  remove(@Param('id') id: string) {
    return this.teacherOrganizationsService.remove(id);
  }
}
