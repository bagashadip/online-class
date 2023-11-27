import { Test, TestingModule } from '@nestjs/testing';
import { TeacherCertificatesController } from './teacher-certificates.controller';
import { TeacherCertificatesService } from './teacher-certificates.service';

describe('TeacherCertificatesController', () => {
  let controller: TeacherCertificatesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeacherCertificatesController],
      providers: [TeacherCertificatesService],
    }).compile();

    controller = module.get<TeacherCertificatesController>(
      TeacherCertificatesController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
