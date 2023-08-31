import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { TeachersService } from './teachers.service';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { ApiBearerAuth, ApiCreatedResponse, ApiExcludeController, ApiExcludeEndpoint, ApiOkResponse, ApiOperation, ApiTags, getSchemaPath } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CheckPermissions, Permissions, PermissionsGuard } from '@/utils/casl/permissions.guard';
import { TeacherEntity } from './entities/teacher.entity';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { UpdateStatusTeacherDto } from './dto/update-status-teacher.dto';

@Controller('teachers')
@ApiTags('Teachers')
// @ApiExcludeController()
@ApiBearerAuth('JWT')
export class TeachersController {
  constructor(private readonly teachersService: TeachersService) {}

  @Get()
  @ApiExcludeEndpoint()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'user-management:teachers'])
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        data: {
          $ref: getSchemaPath(TeacherEntity)
        },
        total: {
          type: 'number'
        }
      }
    }
  })
  
  @ApiExcludeEndpoint()
  findAll(@Query() query: DataTableDto) {
    return this.teachersService.findAll(query);
  }

  @Post()
  @ApiExcludeEndpoint()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.CREATE, 'user-management:teachers'])
  @ApiCreatedResponse({ type: TeacherEntity })
  create(@Body() createTeacherDto: CreateTeacherDto) {
    return this.teachersService.create(createTeacherDto);
  }

  @Get(':id')
  @ApiExcludeEndpoint()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'user-management:teachers'])
  @ApiCreatedResponse({ type: TeacherEntity })
  findOne(@Param('id') id: string) {
    return this.teachersService.findOne(id);
  }

  @Patch(':id')
  @ApiExcludeEndpoint()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.UPDATE, 'user-management:teachers'])
  @ApiCreatedResponse({ type: TeacherEntity })
  update(@Param('id') id: string, @Body() updateTeacherDto: UpdateTeacherDto) {
    return this.teachersService.update(id, updateTeacherDto);
  }

  @Delete(':id')
  @ApiExcludeEndpoint()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.DELETE, 'user-management:teachers'])
  @ApiCreatedResponse({ type: TeacherEntity })
  remove(@Param('id') id: string) {
    return this.teachersService.remove(id);
  }

  @Patch('change-status/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.UPDATE, 'user-management:teachers'])
  @ApiCreatedResponse({ type: TeacherEntity})
  changeStatus(@Param('id') id: string, @Body() updateStatusTeacherDto: UpdateStatusTeacherDto) {
    return this.teachersService.changeStatus(id, updateStatusTeacherDto); 
  }
}
