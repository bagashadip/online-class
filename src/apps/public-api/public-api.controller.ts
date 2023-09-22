import {
  Controller,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import { PublicApiService } from './public-api.service';
import { ApiOkResponse, ApiTags, getSchemaPath } from '@nestjs/swagger';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { CourseEntity } from '../courses/entities/course.entity';

@Controller('public-api')
@ApiTags('Public API')
export class PublicApiController {
  constructor(private readonly publicApiService: PublicApiService) {}

  @Get('courses')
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
    return this.publicApiService.findAll(query);
  }

  @Get('course/:id')
  @ApiOkResponse({ type: CourseEntity })
  findOne(@Param('id') id: string) {
    return this.publicApiService.findOne(id);
  }
}
