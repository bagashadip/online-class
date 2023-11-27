import { Test, TestingModule } from '@nestjs/testing';
import { TeacherOrganizationsService } from './teacher-organizations.service';

describe('TeacherOrganizationsService', () => {
  let service: TeacherOrganizationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TeacherOrganizationsService],
    }).compile();

    service = module.get<TeacherOrganizationsService>(
      TeacherOrganizationsService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
