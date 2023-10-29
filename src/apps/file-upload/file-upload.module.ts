import { Module } from '@nestjs/common';
import { FileUploadService } from '@/utils/s3/s3.service';
import { FileUploadController } from './file-upload.controller';

@Module({
  controllers: [FileUploadController],
  providers: [FileUploadService],
})
export class FileUploadModule {}
