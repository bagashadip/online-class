import { Module } from '@nestjs/common';
import { DocumentationsService } from './documentations.service';
import { DocumentationsController } from './documentations.controller';

@Module({
  controllers: [DocumentationsController],
  providers: [DocumentationsService],
})
export class DocumentationManagementModule {}
