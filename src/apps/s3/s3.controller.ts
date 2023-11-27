import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  FileTypeValidator,
  MaxFileSizeValidator,
  UseGuards,
} from '@nestjs/common';
import { S3Service } from '@/utils/s3/s3.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FileUploadDto } from './dto/file-upload.dto';
import {
  CheckPermissions,
  PermissionsGuard,
  Permissions,
} from '@/utils/casl/permissions.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('s3')
@ApiTags('AWS S3')
@ApiBearerAuth('JWT')
export class S3Controller {
  constructor(private readonly s3Service: S3Service) {}

  @Post('file-upload')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.CREATE, 's3:file-upload'])
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  async upload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new FileTypeValidator({ fileType: 'pdf|png|jpeg|mp4' }),
          new MaxFileSizeValidator({ maxSize: 10485760 }),
        ],
      }),
    )
    file,
    @Body() fileUploadDto: FileUploadDto,
  ) {
    return await this.s3Service.upload(file, 'private');
  }

  @Get('download-file/:filename')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.READ, 's3:download-file'])
  async getFile(@Param('filename') filename: string) {
    return await this.s3Service.downloadFile(filename, 'private');
  }
}
