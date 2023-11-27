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
} from '@nestjs/common';
import { CourseStatusesService } from './course-statuses.service';
import { CreateCourseStatusDto } from './dto/create-course-status.dto';
import { UpdateCourseStatusDto } from './dto/update-course-status.dto';
import { CourseStatusEntity } from './entities/course-status.entity';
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
import { APPLICATIONS } from '@/constants/applications';

@Controller('course-management')
@ApiTags('Course Management')
@ApiBearerAuth('JWT')
export class CourseStatusesController {
  constructor(private readonly courseStatusesService: CourseStatusesService) {}

  @Get('statuses')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'course-management:statuses'])
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        data: {
          $ref: getSchemaPath(CourseStatusEntity),
        },
        total: {
          type: 'number',
        },
      },
    },
  })
  findAll(@Query() query: DataTableDto) {
    return this.courseStatusesService.findAll(query);
  }

  @Get('statuses/list')
  @UseGuards(JwtAuthGuard)
  list() {
    return this.courseStatusesService.list();
  }

  @Get('status/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'course-management:statuses'])
  @ApiOkResponse({ type: CourseStatusEntity })
  findOne(@Param('id') id: string) {
    return this.courseStatusesService.findOne(id);
  }

  @Post('status')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.CREATE, 'course-management:statuses'])
  @ApiCreatedResponse({ type: CourseStatusEntity })
  create(@Body() createCourseStatusDto: CreateCourseStatusDto) {
    return this.courseStatusesService.create(createCourseStatusDto);
  }

  @Patch('status/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.UPDATE, 'course-management:statuses'])
  @ApiOkResponse({ type: CourseStatusEntity })
  update(
    @Param('id') id: string,
    @Body() updateCourseStatusDto: UpdateCourseStatusDto,
  ) {
    return this.courseStatusesService.update(id, updateCourseStatusDto);
  }

  @Delete('status/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.DELETE, 'course-management:statuses'])
  @ApiOkResponse({ type: CourseStatusEntity })
  remove(@Param('id') id: string) {
    return this.courseStatusesService.remove(id);
  }
}
