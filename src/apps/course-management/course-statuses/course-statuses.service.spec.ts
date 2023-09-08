import { Test, TestingModule } from '@nestjs/testing';
import { CourseStatusesService } from './course-statuses.service';

describe('CourseStatusesService', () => {
  let service: CourseStatusesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CourseStatusesService],
    }).compile();

    service = module.get<CourseStatusesService>(CourseStatusesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
