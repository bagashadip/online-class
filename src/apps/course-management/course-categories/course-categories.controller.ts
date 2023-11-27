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
import { CourseCategoriesService } from './course-categories.service';
import { CreateCourseCategoryDto } from './dto/create-course-category.dto';
import { UpdateCourseCategoryDto } from './dto/update-course-category.dto';
import { CourseCategoryEntity } from './entities/course-category.entity';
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

@Controller('course-management')
@ApiTags('Course Management')
@ApiBearerAuth('JWT')
export class CourseCategoriesController {
  constructor(
    private readonly courseCategoriesService: CourseCategoriesService,
  ) {}

  @Get('categories')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'course-management:categories'])
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        data: {
          $ref: getSchemaPath(CourseCategoryEntity),
        },
        total: {
          type: 'number',
        },
      },
    },
  })
  findAll(@Query() query: DataTableDto) {
    return this.courseCategoriesService.findAll(query);
  }

  @Get('categories/list')
  @UseGuards(JwtAuthGuard)
  list() {
    return this.courseCategoriesService.list();
  }

  @Get('category/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 'course-management:categories'])
  @ApiOkResponse({ type: CourseCategoryEntity })
  findOne(@Param('id') id: string) {
    return this.courseCategoriesService.findOne(id);
  }

  @Post('category')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.CREATE, 'course-management:categories'])
  @ApiCreatedResponse({ type: CourseCategoryEntity })
  create(@Body() createCourseCategoryDto: CreateCourseCategoryDto) {
    return this.courseCategoriesService.create(createCourseCategoryDto);
  }

  @Patch('category/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.UPDATE, 'course-management:categories'])
  @ApiOkResponse({ type: CourseCategoryEntity })
  update(
    @Param('id') id: string,
    @Body() updateCourseCategoryDto: UpdateCourseCategoryDto,
  ) {
    return this.courseCategoriesService.update(id, updateCourseCategoryDto);
  }

  @Delete('category/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.DELETE, 'course-management:categories'])
  @ApiOkResponse({ type: CourseCategoryEntity })
  remove(@Param('id') id: string) {
    return this.courseCategoriesService.remove(id);
  }
}
