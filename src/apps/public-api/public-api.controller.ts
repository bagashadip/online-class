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
import { S3 } from 'aws-sdk';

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
    return await this.fileUploadService.upload(file, 'public');
  }

  @Get('get-image')
  getImage(){
    const s3 = this.getS3();
    const presignedPutUrl = s3.getSignedUrl('putObject', {
      Bucket: 'jslab-kelasbersama-public-dev',
      Key: 'cdnlogo.com_instagram.png',
    });
    console.log('sending presigned url', presignedPutUrl);
    return {url: presignedPutUrl};

    // return new Promise((resolve, reject) => {
    //   const s3 = this.getS3();
    //   let params = { Bucket: 'jslab-kelasbersama-public-dev', Key: 'cdnlogo.com_instagram.png' };
    //   s3.getObject(params, (err, obj) => {
    //    if (err || !obj) {
    //     reject(err);
    //    } else {
    //     s3.getSignedUrl("getObject", params, (err, url) => {
    //      if (err) {
    //       reject(err);
    //      } else {
    //       resolve(url.split("?")[0]);
    //      }
    //     }); // getSignedUrl
    //    }
    //   }); // getObject
    //  });
  }

  getS3() {
    return new S3({
      accessKeyId: process.env.AWS_S3_ACCESS_KEY_PUBLIC,
      secretAccessKey: process.env.AWS_S3_KEY_SECRET_PUBLIC,
      region: process.env.AWS_S3_REGION_PUBLIC,
    });
  }
}
