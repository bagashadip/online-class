import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, ParseFilePipe, FileTypeValidator, MaxFileSizeValidator, UseGuards } from '@nestjs/common';
import { FileUploadService } from '@/utils/s3/s3.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FileUploadDto } from './dto/file-upload.dto';
import { CheckPermissions, PermissionsGuard, Permissions } from '@/utils/casl/permissions.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('file-upload')
@ApiTags('File Upload')
@ApiBearerAuth('JWT')
export class FileUploadController {
  constructor(private readonly fileUploadService: FileUploadService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @CheckPermissions([Permissions.CREATE, 'file-upload:file-upload'])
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
    return await this.fileUploadService.upload(file, 'private');
  }
}
