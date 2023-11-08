import { Module } from '@nestjs/common';
import { PublicApiService } from './public-api.service';
import { PublicApiController } from './public-api.controller';
import { S3Service } from '@/utils/s3/s3.service';

@Module({
  controllers: [PublicApiController],
  providers: [PublicApiService, S3Service],
})
export class PublicApiModule {}
