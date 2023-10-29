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
import { FileUploadDto } from '../file-upload/dto/file-upload.dto';
import { FileUploadService } from '@/utils/s3/s3.service';

@Controller('public-api')
@ApiTags('Public API')
export class PublicApiController {
  constructor(
    private readonly publicApiService: PublicApiService,
    private readonly fileUploadService: FileUploadService,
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
  @ApiExcludeEndpoint()
  @Redirect('http://192.168.11.189:30080/login', HttpStatus.TEMPORARY_REDIRECT)
  async verifyAccount(@Param('token') token: string) {
    const verifyAccount = await this.publicApiService.verifyAccount(token);

    if (verifyAccount.status === 1) {
      return { url: 'http://192.168.11.189:30080/login' };
    }
  }

  @Post('file-upload')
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
    return await this.fileUploadService.upload(file);
  }
}
