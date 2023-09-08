import {
  Controller,
  Get,
  Query,
} from '@nestjs/common';
import { PublicApiService } from './public-api.service';
import { ApiOkResponse, ApiTags, getSchemaPath } from '@nestjs/swagger';
import { CourseEntity } from '../courses/entities/courses.entity';
import { DataTableDto } from '@/utils/datatable/datatable.dto';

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
}
