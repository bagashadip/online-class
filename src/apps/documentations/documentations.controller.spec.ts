import { Test, TestingModule } from '@nestjs/testing';
import { DocumentationsController } from './documentations.controller';
import { DocumentationsService } from './documentations.service';

describe('DocumentationsController', () => {
  let controller: DocumentationsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DocumentationsController],
      providers: [DocumentationsService],
    }).compile();

    controller = module.get<DocumentationsController>(DocumentationsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
