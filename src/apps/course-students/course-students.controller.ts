import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Request } from '@nestjs/common';
import { CourseStudentsService } from './course-students.service';
import { CreateCourseStudentDto } from './dto/create-course-student.dto';
import { UpdateCourseStudentDto } from './dto/update-course-student.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CheckPermissions, Permissions, PermissionsGuard } from '@/utils/casl/permissions.guard';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags, getSchemaPath } from '@nestjs/swagger';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { CourseStudentEntity } from './entities/course-student.entity';
import { ChangeStatusDto } from './dto/change-status.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';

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
  findAll(@Query() query: DataTableDto) {
    return this.courseStudentsService.findAll(query);
  }

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.CREATE, 'course-students:course-students'])
  @ApiCreatedResponse({ type: CourseStudentEntity })
  create(@Body() createCourseStudentDto: CreateCourseStudentDto) {
    return this.courseStudentsService.create(createCourseStudentDto);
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
  update(@Param('id') id: string, @Body() updateCourseStudentDto: UpdateCourseStudentDto) {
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
  @ApiCreatedResponse({ type: CourseStudentEntity})
  changeStatus(@Param('id') id: string, @Body() changeStatusDto: ChangeStatusDto) {
    return this.courseStudentsService.changeStatus(id, changeStatusDto); 
  }

  @Patch('update-rating/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.UPDATE, 'course-students:course-students'])
  @ApiCreatedResponse({ type: CourseStudentEntity })
  updateRating(@Param('id') courseId: string, @Request() req, @Body() updateRatingDto: UpdateRatingDto) {
    return this.courseStudentsService.updateRating(req.user.id, courseId, updateRatingDto);
  }
}
