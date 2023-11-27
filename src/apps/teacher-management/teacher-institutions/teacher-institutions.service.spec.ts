import { Test, TestingModule } from '@nestjs/testing';
import { TeacherInstitutionsService } from './teacher-institutions.service';

describe('TeacherInstitutionsService', () => {
  let service: TeacherInstitutionsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TeacherInstitutionsService],
    }).compile();

    service = module.get<TeacherInstitutionsService>(
      TeacherInstitutionsService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
