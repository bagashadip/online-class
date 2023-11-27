import { Test, TestingModule } from '@nestjs/testing';
import { TeacherCertificatesService } from './teacher-certificates.service';

describe('TeacherCertificatesService', () => {
  let service: TeacherCertificatesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TeacherCertificatesService],
    }).compile();

    service = module.get<TeacherCertificatesService>(
      TeacherCertificatesService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
