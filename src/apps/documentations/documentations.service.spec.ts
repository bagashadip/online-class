import { Test, TestingModule } from '@nestjs/testing';
import { DocumentationsService } from './documentations.service';

describe('DocumentationsService', () => {
  let service: DocumentationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DocumentationsService],
    }).compile();

    service = module.get<DocumentationsService>(DocumentationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
