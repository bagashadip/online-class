import { Test, TestingModule } from '@nestjs/testing';
import { TeacherInstitutionsController } from './teacher-institutions.controller';
import { TeacherInstitutionsService } from './teacher-institutions.service';

describe('TeacherInstitutionsController', () => {
  let controller: TeacherInstitutionsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeacherInstitutionsController],
      providers: [TeacherInstitutionsService],
    }).compile();

    controller = module.get<TeacherInstitutionsController>(
      TeacherInstitutionsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
