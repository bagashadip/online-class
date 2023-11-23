import {
  Controller,
  Get,
  Param,
  Query,
  Redirect,
  HttpStatus,
  Post,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  FileTypeValidator,
  MaxFileSizeValidator,
  Body,
} from '@nestjs/common';
import { PublicApiService } from './public-api.service';
import { ApiConsumes, ApiExcludeEndpoint, ApiOkResponse, ApiTags, getSchemaPath } from '@nestjs/swagger';
import { DataTableDto } from '@/utils/datatable/datatable.dto';
import { CourseEntity } from '../courses/entities/course.entity';
import { FileInterceptor } from '@nestjs/platform-express';
import { FileUploadDto } from '../s3/dto/file-upload.dto';
import { S3Service } from '@/utils/s3/s3.service';

@Controller('public-api')
@ApiTags('Public API')
export class PublicApiController {
  constructor(
    private readonly publicApiService: PublicApiService,
    private readonly s3Service: S3Service,
  ) {}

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

  @Get('verify-account/:token')
  async verifyAccount(@Param('token') token: string) {
    return await this.publicApiService.verifyAccount(token);
  }

  @Post('s3/file-upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  async upload(@UploadedFile(
    new ParseFilePipe({
      validators: [
          new FileTypeValidator({fileType: 'pdf|png|jpeg'}),
          new MaxFileSizeValidator({ maxSize: 5242880 }),
      ],
  })
  ) file, @Body() fileUploadDto: FileUploadDto) {
    return await this.s3Service.upload(file, 'public');
  }

  @Get('s3/download-file/:filename')
  async getFile(@Param('filename') filename: string) {
    return await this.s3Service.downloadFile(filename, 'public');
  }

  @Get('test-datatable')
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
  testDatatable(@Query() query: DataTableDto) {
    return this.publicApiService.testDatatable(query);
  }

  @Get('test-query')
  testQuery() {
    return this.publicApiService.testQuery();
  }
}
